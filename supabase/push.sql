-- La Perku · suscripciones a notificaciones push
create table if not exists public.push_subs (
  endpoint   text primary key,
  user_id    uuid not null references auth.users(id) on delete cascade,
  p256dh     text not null,
  auth       text not null,
  ua         text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists push_subs_user_idx on public.push_subs (user_id);
alter table public.push_subs enable row level security;
revoke all on public.push_subs from anon;
grant select, insert, update, delete on public.push_subs to authenticated;
drop policy if exists "cada uno ve sus suscripciones" on public.push_subs;
create policy "cada uno ve sus suscripciones" on public.push_subs for select to authenticated using (user_id = auth.uid());
drop policy if exists "cada uno guarda su suscripcion" on public.push_subs;
create policy "cada uno guarda su suscripcion" on public.push_subs for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "cada uno actualiza su suscripcion" on public.push_subs;
create policy "cada uno actualiza su suscripcion" on public.push_subs for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "cada uno borra su suscripcion" on public.push_subs;
create policy "cada uno borra su suscripcion" on public.push_subs for delete to authenticated using (user_id = auth.uid());
alter table public.push_subs add column if not exists lang text not null default 'ca';

-- Extensiones para el recordatorio diario (cron + llamadas http)
create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Permisos para la función de notificaciones (rol de servicio)
grant usage on schema public to service_role;
grant select on public.members, public.invites, public.events, public.attendance, public.settings to service_role;
grant select, delete on public.push_subs to service_role;
