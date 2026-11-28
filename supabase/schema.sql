-- La Perku · esquema de base de datos
-- Ejecuta este archivo entero en Supabase → SQL Editor.
-- Usuarios: el nombre de usuario se guarda como <usuario>@laperku.app y la
-- contraseña real es "laperku:<usuario>" (la app lo hace sola: el usuario
-- solo escribe su nombre en los dos campos).

-- ── Tablas ───────────────────────────────────────────────────────────────
create table if not exists public.invites (
  username   text primary key check (username ~ '^[a-z0-9._ñ-]{3,20}$'),
  role       text not null check (role in ('admin','viewer')),
  created_at timestamptz not null default now()
);

create table if not exists public.members (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  username   text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.songs (
  id         text primary key,
  name       text not null,
  position   int  not null default 0,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

create table if not exists public.settings (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);

-- ── Funciones de permisos ────────────────────────────────────────────────
-- La lista de invitados (invites) manda: si quitas a alguien de ahí,
-- pierde el acceso al momento, aunque siga teniendo sesión abierta.
create or replace function public.my_role()
returns text language sql stable security definer set search_path = public as $$
  select i.role from members m join invites i on i.username = m.username
  where m.user_id = auth.uid()
$$;

create or replace function public.is_member()
returns boolean language sql stable security definer set search_path = public as $$
  select public.my_role() is not null
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role() = 'admin', false)
$$;

-- La app la llama al entrar: une la cuenta con su invitación y devuelve el rol.
create or replace function public.claim_membership()
returns json language plpgsql security definer set search_path = public as $$
declare
  uname text;
  r text;
begin
  if auth.uid() is null then return null; end if;
  select split_part(email, '@', 1) into uname from auth.users where id = auth.uid();
  select role into r from invites where username = uname;
  if r is null then
    delete from members where user_id = auth.uid();
    return null;
  end if;
  delete from members where username = uname and user_id <> auth.uid();
  insert into members (user_id, username) values (auth.uid(), uname)
    on conflict (user_id) do update set username = excluded.username;
  return json_build_object('username', uname, 'role', r);
end $$;

revoke all on function public.claim_membership() from public, anon;
grant execute on function public.claim_membership() to authenticated;

-- Solo se pueden crear cuentas de usuarios invitados.
create or replace function public.only_invited_signup()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.email not like '%@laperku.app'
     or not exists (select 1 from public.invites where username = split_part(new.email, '@', 1)) then
    raise exception 'Usuario no invitado a La Perku';
  end if;
  return new;
end $$;

drop trigger if exists only_invited_signup on auth.users;
create trigger only_invited_signup
  before insert on auth.users
  for each row execute function public.only_invited_signup();

-- ── Permisos de la Data API ──────────────────────────────────────────────
-- Los proyectos nuevos de Supabase ya no exponen las tablas automáticamente:
-- hay que darlas de alta para los usuarios con sesión (las reglas RLS de abajo
-- siguen decidiendo qué puede ver y hacer cada uno).
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.songs, public.settings, public.invites to authenticated;
grant select, delete on public.members to authenticated;
grant execute on function public.my_role(), public.is_member(), public.is_admin() to authenticated;

-- ── Reglas de acceso (RLS) ───────────────────────────────────────────────
alter table public.invites  enable row level security;
alter table public.members  enable row level security;
alter table public.songs    enable row level security;
alter table public.settings enable row level security;

drop policy if exists "admins gestionan invitados" on public.invites;
create policy "admins gestionan invitados" on public.invites
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "ver miembros" on public.members;
create policy "ver miembros" on public.members
  for select to authenticated using (public.is_admin() or user_id = auth.uid());
drop policy if exists "admins quitan miembros" on public.members;
create policy "admins quitan miembros" on public.members
  for delete to authenticated using (public.is_admin());

drop policy if exists "miembros leen canciones" on public.songs;
create policy "miembros leen canciones" on public.songs
  for select to authenticated using (public.is_member());
drop policy if exists "admins editan canciones" on public.songs;
create policy "admins editan canciones" on public.songs
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "miembros leen ajustes" on public.settings;
create policy "miembros leen ajustes" on public.settings
  for select to authenticated using (public.is_member());
drop policy if exists "admins editan ajustes" on public.settings;
create policy "admins editan ajustes" on public.settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
