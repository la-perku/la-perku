-- La Perku · historial de cambios de las canciones
-- Ejecutar una vez en Supabase → SQL Editor. Se puede volver a ejecutar sin problema.
--
-- Qué hace:
--  * Cada vez que se guarda una canción con cambios, guarda la versión anterior
--    en song_versions con quién la hizo y cuándo.
--  * Solo guarda si la canción cambió de verdad (guardar sin cambios no ocupa nada).
--  * Se quedan las últimas 20 versiones de cada canción; las más viejas se borran solas.
--  * songs.updated_by / updated_at dicen quién la editó por última vez.

create table if not exists public.song_versions (
  id         bigint generated always as identity primary key,
  song_id    text not null,
  name       text not null,
  data       jsonb not null,
  edited_at  timestamptz,
  edited_by  uuid references auth.users(id) on delete set null,
  saved_at   timestamptz not null default now()
);
create index if not exists song_versions_song_idx on public.song_versions (song_id, id desc);

alter table public.song_versions enable row level security;
revoke all on public.song_versions from anon;
grant select on public.song_versions to authenticated;
drop policy if exists "editores ven versiones" on public.song_versions;
create policy "editores ven versiones" on public.song_versions for select to authenticated
  using (public.is_editor());

-- Guarda la versión anterior y apunta quién edita
create or replace function public.songs_track_changes()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.updated_at := now();
    new.updated_by := coalesce(auth.uid(), new.updated_by);
    return new;
  end if;
  if new.data is not distinct from old.data and new.name is not distinct from old.name then
    new.updated_at := old.updated_at;
    new.updated_by := old.updated_by;
    return new;
  end if;
  insert into song_versions (song_id, name, data, edited_at, edited_by)
    values (old.id, old.name, old.data, old.updated_at, old.updated_by);
  delete from song_versions
    where song_id = old.id
      and id not in (select id from song_versions where song_id = old.id order by id desc limit 20);
  new.updated_at := now();
  new.updated_by := coalesce(auth.uid(), new.updated_by);
  return new;
end $$;

drop trigger if exists songs_track_changes on public.songs;
create trigger songs_track_changes before insert or update on public.songs
  for each row execute function public.songs_track_changes();

-- Nombre visible de un usuario (o su usuario si no tiene nombre)
create or replace function public.member_label(uid uuid)
returns text language sql stable security definer set search_path = public as $$
  select coalesce(nullif(i.display_name, ''), m.username)
  from members m left join invites i on i.username = m.username
  where m.user_id = uid
$$;

-- Última edición de cada canción (lo ve cualquier miembro)
create or replace function public.song_editors()
returns table (song_id text, updated_at timestamptz, editor text)
language sql stable security definer set search_path = public as $$
  select s.id, s.updated_at, public.member_label(s.updated_by)
  from songs s
  where exists (select 1 from members where user_id = auth.uid())
$$;

-- Lista de versiones anteriores de una canción (solo editores)
create or replace function public.song_history(sid text)
returns table (id bigint, name text, edited_at timestamptz, editor text, saved_at timestamptz)
language sql stable security definer set search_path = public as $$
  select v.id, v.name, v.edited_at, public.member_label(v.edited_by), v.saved_at
  from song_versions v
  where v.song_id = sid and public.is_editor()
  order by v.id desc
$$;

revoke all on function public.member_label(uuid) from public, anon;
revoke all on function public.song_editors() from public, anon;
revoke all on function public.song_history(text) from public, anon;
grant execute on function public.song_editors(), public.song_history(text) to authenticated;
