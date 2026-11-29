-- La Perku · contraseñas propias, cambio de rol y restablecer contraseña.
-- Ejecútalo una vez en Supabase → SQL Editor → New query → Run.

-- 1) Marca de "tiene que cambiar la contraseña" (todos la tienen que cambiar la próxima vez).
alter table public.invites add column if not exists must_change boolean not null default true;

-- 2) Al entrar, devolver también si tiene que cambiarla.
create or replace function public.claim_membership()
returns json language plpgsql security definer set search_path = public as $$
declare
  uname text;
  r text;
  mc boolean;
begin
  if auth.uid() is null then return null; end if;
  select split_part(email, '@', 1) into uname from auth.users where id = auth.uid();
  select role, must_change into r, mc from invites where username = uname;
  if r is null then
    delete from members where user_id = auth.uid();
    return null;
  end if;
  delete from members where username = uname and user_id <> auth.uid();
  insert into members (user_id, username) values (auth.uid(), uname)
    on conflict (user_id) do update set username = excluded.username;
  return json_build_object('username', uname, 'role', r, 'must_change', coalesce(mc, false));
end $$;

-- 3) El propio usuario avisa de que ya cambió su contraseña.
create or replace function public.password_changed()
returns void language plpgsql security definer set search_path = public as $$
begin
  update invites set must_change = false
   where username = (select split_part(email, '@', 1) from auth.users where id = auth.uid());
end $$;

-- 4) Admin: cambiar el rol de un usuario (sin dejar el grupo sin admins).
create or replace function public.admin_set_role(uname text, new_role text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Solo un admin puede hacer esto'; end if;
  if new_role not in ('admin','viewer') then raise exception 'Rol no válido'; end if;
  if new_role = 'viewer'
     and (select role from invites where username = uname) = 'admin'
     and (select count(*) from invites where role = 'admin') <= 1 then
    raise exception 'Tiene que quedar al menos un admin';
  end if;
  update invites set role = new_role where username = uname;
end $$;

-- 5) Admin: restablecer la contraseña (vuelve a ser el nombre de usuario y la tendrá que cambiar).
create or replace function public.admin_reset_password(uname text)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare uid uuid;
begin
  if not public.is_admin() then raise exception 'Solo un admin puede hacer esto'; end if;
  if not exists (select 1 from invites where username = uname) then raise exception 'Ese usuario no existe'; end if;
  update invites set must_change = true where username = uname;
  select id into uid from auth.users where email = uname || '@laperku.app';
  if uid is not null then
    update auth.users
       set encrypted_password = extensions.crypt('laperku:' || uname, extensions.gen_salt('bf')),
           updated_at = now()
     where id = uid;
    delete from auth.refresh_tokens where user_id::text = uid::text;
    delete from auth.sessions where user_id = uid;
  end if;
end $$;

revoke all on function public.password_changed(), public.admin_set_role(text,text), public.admin_reset_password(text) from public, anon;
grant execute on function public.password_changed(), public.admin_set_role(text,text), public.admin_reset_password(text) to authenticated;
