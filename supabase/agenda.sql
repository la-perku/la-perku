-- La Perku · agenda de bolos, confirmación de asistencia, avisos y formación
-- Ejecutar en Supabase → SQL Editor (proyecto xdykwktvmnozcmogijar). Se puede repetir.

-- Quién gestiona bolos y avisos: admin, jefa y director
create or replace function public.is_gigman()
returns boolean language sql stable security definer set search_path = public as $fn$
  select coalesce(public.my_role() in ('admin','jefa','director'), false)
$fn$;
grant execute on function public.is_gigman() to authenticated;

create table if not exists public.events (
  id         uuid primary key default gen_random_uuid(),
  title      text not null,
  starts_at  timestamptz not null,
  place      text not null default '',
  notes      text not null default '',
  formation  jsonb,
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists events_starts_idx on public.events (starts_at);

create table if not exists public.attendance (
  event_id   uuid not null references public.events(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade default auth.uid(),
  status     text not null check (status in ('yes','maybe','no')),
  updated_at timestamptz not null default now(),
  primary key (event_id, user_id)
);

create table if not exists public.notices (
  id         uuid primary key default gen_random_uuid(),
  title      text not null,
  body       text not null default '',
  event_id   uuid references public.events(id) on delete cascade,
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists notices_created_idx on public.notices (created_at desc);

create table if not exists public.notice_reads (
  notice_id uuid not null references public.notices(id) on delete cascade,
  user_id   uuid not null references auth.users(id) on delete cascade default auth.uid(),
  read_at   timestamptz not null default now(),
  primary key (notice_id, user_id)
);

alter table public.events enable row level security;
alter table public.attendance enable row level security;
alter table public.notices enable row level security;
alter table public.notice_reads enable row level security;
revoke all on public.events, public.attendance, public.notices, public.notice_reads from anon;
grant select, insert, update, delete on public.events, public.attendance, public.notices, public.notice_reads to authenticated;

drop policy if exists "miembros ven bolos" on public.events;
create policy "miembros ven bolos" on public.events for select to authenticated using (public.is_member());
drop policy if exists "gestores crean bolos" on public.events;
create policy "gestores crean bolos" on public.events for insert to authenticated with check (public.is_gigman());
drop policy if exists "gestores editan bolos" on public.events;
create policy "gestores editan bolos" on public.events for update to authenticated using (public.is_gigman()) with check (public.is_gigman());
drop policy if exists "gestores borran bolos" on public.events;
create policy "gestores borran bolos" on public.events for delete to authenticated using (public.is_gigman());

drop policy if exists "miembros ven asistencia" on public.attendance;
create policy "miembros ven asistencia" on public.attendance for select to authenticated using (public.is_member());
drop policy if exists "cada uno confirma lo suyo" on public.attendance;
create policy "cada uno confirma lo suyo" on public.attendance for insert to authenticated with check (user_id = auth.uid() and public.is_member());
drop policy if exists "cada uno cambia lo suyo" on public.attendance;
create policy "cada uno cambia lo suyo" on public.attendance for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "cada uno borra lo suyo" on public.attendance;
create policy "cada uno borra lo suyo" on public.attendance for delete to authenticated using (user_id = auth.uid());

drop policy if exists "miembros ven avisos" on public.notices;
create policy "miembros ven avisos" on public.notices for select to authenticated using (public.is_member());
drop policy if exists "gestores crean avisos" on public.notices;
create policy "gestores crean avisos" on public.notices for insert to authenticated with check (public.is_gigman());
drop policy if exists "gestores borran avisos" on public.notices;
create policy "gestores borran avisos" on public.notices for delete to authenticated using (public.is_gigman());

drop policy if exists "cada uno ve sus leidos" on public.notice_reads;
create policy "cada uno ve sus leidos" on public.notice_reads for select to authenticated using (user_id = auth.uid());
drop policy if exists "cada uno marca leido" on public.notice_reads;
create policy "cada uno marca leido" on public.notice_reads for insert to authenticated with check (user_id = auth.uid());

-- Toda la gente del grupo con su respuesta a un bolo (también quien no ha respondido)
create or replace function public.event_people(eid uuid)
returns table (user_id uuid, username text, label text, role text, instrument text, status text)
language sql stable security definer set search_path = public as $fn$
  select m.user_id, m.username, coalesce(nullif(i.display_name, ''), m.username), i.role, i.instrument, a.status
  from members m
  left join invites i on i.username = m.username
  left join attendance a on a.event_id = eid and a.user_id = m.user_id
  where public.is_member()
  order by 3
$fn$;
revoke all on function public.event_people(uuid) from public, anon;
grant execute on function public.event_people(uuid) to authenticated;

-- Hora sin definir y avisos solo para quienes van (diciembre 2026)
alter table public.events add column if not exists time_tbd boolean not null default false;
alter table public.notices add column if not exists only_going boolean not null default false;

-- Fecha límite, cambios del bolo y de la formación (diciembre 2026)
alter table public.events add column if not exists deadline date;
alter table public.events add column if not exists updated_at timestamptz not null default now();
alter table public.events add column if not exists formation_at timestamptz;

create or replace function public.events_track_changes()
returns trigger language plpgsql as $fn$
begin
  if tg_op = 'UPDATE' then
    if (new.title, new.starts_at, new.place, new.notes, new.time_tbd, new.deadline)
       is distinct from (old.title, old.starts_at, old.place, old.notes, old.time_tbd, old.deadline) then
      new.updated_at := now();
    else
      new.updated_at := old.updated_at;
    end if;
    if new.formation is distinct from old.formation then
      new.formation_at := now();
    end if;
  else
    new.updated_at := now();
    if new.formation is not null then new.formation_at := now(); end if;
  end if;
  return new;
end $fn$;
drop trigger if exists events_track_changes on public.events;
create trigger events_track_changes before insert or update on public.events
  for each row execute function public.events_track_changes();
