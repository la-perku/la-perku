-- La Perku · roles (admin, director, jefa, músico), nombre visible, instrumento y contraseñas propias.
-- Ejecútalo UNA vez en Supabase → SQL Editor → New query → pegar → Run.
-- Incluye lo de contrasenas.sql: no hace falta ejecutar ese.
--   admin    = todo
--   director = crear y editar canciones y sonidos
--   jefa     = crear, editar y quitar usuarios (no puede tocar admins)
--   viewer   = músico: solo escuchar

-- 1) Columnas y roles
alter table public.invites add column if not exists must_change  boolean not null default true;
alter table public.invites add column if not exists display_name text;
alter table public.invites add column if not exists instrument   text;
alter table public.invites drop constraint if exists invites_role_check;
alter table public.invites add constraint invites_role_check check (role in ('admin','director','jefa','viewer'));
alter table public.invites drop constraint if exists invites_instrument_check;
alter table public.invites add constraint invites_instrument_check
  check (instrument is null or instrument in ('repe','caja','zurdo','contra','cort','tamb'));

-- 2) Permisos por rol
create or replace function public.is_editor()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role() in ('admin','director'), false)
$$;
create or replace function public.is_userman()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role() in ('admin','jefa'), false)
$$;
create or replace function public.my_username()
returns text language sql stable security definer set search_path = public as $$
  select username from members where user_id = auth.uid()
$$;
grant execute on function public.is_editor(), public.is_userman(), public.my_username() to authenticated;

drop policy if exists "admins gestionan invitados" on public.invites;
drop policy if exists "ver invitados" on public.invites;
drop policy if exists "gestionar invitados" on public.invites;
drop policy if exists "crear invitados" on public.invites;
drop policy if exists "editar invitados" on public.invites;
drop policy if exists "borrar invitados" on public.invites;
create policy "ver invitados" on public.invites for select to authenticated
  using (public.is_userman() or username = public.my_username());
create policy "crear invitados" on public.invites for insert to authenticated
  with check (public.is_admin() or (public.my_role() = 'jefa' and role <> 'admin'));
create policy "editar invitados" on public.invites for update to authenticated
  using (public.is_admin() or (public.my_role() = 'jefa' and role <> 'admin'))
  with check (public.is_admin() or (public.my_role() = 'jefa' and role <> 'admin'));
create policy "borrar invitados" on public.invites for delete to authenticated
  using (public.is_admin() or (public.my_role() = 'jefa' and role <> 'admin'));

drop policy if exists "ver miembros" on public.members;
create policy "ver miembros" on public.members for select to authenticated
  using (public.is_userman() or user_id = auth.uid());
drop policy if exists "admins quitan miembros" on public.members;
create policy "admins quitan miembros" on public.members for delete to authenticated
  using (public.is_userman());

drop policy if exists "admins editan canciones" on public.songs;
create policy "admins editan canciones" on public.songs for all to authenticated
  using (public.is_editor()) with check (public.is_editor());
drop policy if exists "admins editan ajustes" on public.settings;
create policy "admins editan ajustes" on public.settings for all to authenticated
  using (public.is_editor()) with check (public.is_editor());

-- 3) Al entrar: rol, nombre, instrumento y si tiene que cambiar la contraseña
create or replace function public.claim_membership()
returns json language plpgsql security definer set search_path = public as $$
declare uname text; i record;
begin
  if auth.uid() is null then return null; end if;
  select split_part(email, '@', 1) into uname from auth.users where id = auth.uid();
  select * into i from invites where username = uname;
  if i.role is null then
    delete from members where user_id = auth.uid();
    return null;
  end if;
  delete from members where username = uname and user_id <> auth.uid();
  insert into members (user_id, username) values (auth.uid(), uname)
    on conflict (user_id) do update set username = excluded.username;
  return json_build_object('username', uname, 'role', i.role, 'must_change', coalesce(i.must_change, false),
                           'display_name', i.display_name, 'instrument', i.instrument);
end $$;

-- 4) El propio usuario
create or replace function public.password_changed()
returns void language plpgsql security definer set search_path = public as $$
begin
  update invites set must_change = false where username = public.my_username();
end $$;
create or replace function public.set_my_name(new_name text)
returns void language plpgsql security definer set search_path = public as $$
begin
  update invites set display_name = nullif(left(btrim(new_name), 30), '') where username = public.my_username();
end $$;

-- 5) Gestión de usuarios (admin y jefa; la jefa no puede tocar ni crear admins)
create or replace function public.admin_update_user(uname text, new_role text, new_instrument text, new_name text)
returns void language plpgsql security definer set search_path = public as $$
declare cur_role text;
begin
  select role into cur_role from invites where username = uname;
  if cur_role is null then raise exception 'Ese usuario no existe'; end if;
  if not (public.is_admin() or (public.my_role() = 'jefa' and cur_role <> 'admin' and new_role <> 'admin')) then
    raise exception 'No tienes permiso para hacer esto';
  end if;
  if new_role not in ('admin','director','jefa','viewer') then raise exception 'Rol no válido'; end if;
  if cur_role = 'admin' and new_role <> 'admin' and (select count(*) from invites where role = 'admin') <= 1 then
    raise exception 'Tiene que quedar al menos un admin';
  end if;
  update invites set role = new_role,
                     instrument = nullif(new_instrument, ''),
                     display_name = nullif(left(btrim(coalesce(new_name, '')), 30), '')
   where username = uname;
end $$;

create or replace function public.admin_reset_password(uname text)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare uid uuid; r text;
begin
  select role into r from invites where username = uname;
  if r is null then raise exception 'Ese usuario no existe'; end if;
  if not (public.is_admin() or (public.my_role() = 'jefa' and r <> 'admin')) then
    raise exception 'No tienes permiso para hacer esto';
  end if;
  update invites set must_change = true where username = uname;
  select id into uid from auth.users where email = uname || '@laperku.app';
  if uid is not null then
    update auth.users
       set encrypted_password = extensions.crypt('laperku:' || uname, extensions.gen_salt('bf')), updated_at = now()
     where id = uid;
    delete from auth.refresh_tokens where user_id::text = uid::text;
    delete from auth.sessions where user_id = uid;
  end if;
end $$;

drop function if exists public.admin_set_role(text, text);
revoke all on function public.password_changed(), public.set_my_name(text),
  public.admin_update_user(text,text,text,text), public.admin_reset_password(text) from public, anon;
grant execute on function public.password_changed(), public.set_my_name(text),
  public.admin_update_user(text,text,text,text), public.admin_reset_password(text) to authenticated;
