-- La Perku · historial de sonidos
-- Ejecutar una vez en Supabase → SQL Editor (proyecto xdykwktvmnozcmogijar).
-- Se puede volver a ejecutar sin problema.
--
-- * Al guardar los sonidos, por cada sonido que cambió se guarda la grabación
--   anterior (solo ese sonido), con quién la subió y cuándo. Últimas 3 por sonido.
-- * Los cambios de la lista de instrumentos se guardan también (últimos 10).

create table if not exists public.sound_versions (
  id         bigint generated always as identity primary key,
  skey       text not null,
  data       text not null,
  edited_at  timestamptz,
  edited_by  uuid references auth.users(id) on delete set null,
  saved_at   timestamptz not null default now()
);
create index if not exists sound_versions_key_idx on public.sound_versions (skey, id desc);

create table if not exists public.sound_meta (
  skey       text primary key,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

alter table public.sound_versions enable row level security;
alter table public.sound_meta enable row level security;
revoke all on public.sound_versions, public.sound_meta from anon;
grant select on public.sound_versions, public.sound_meta to authenticated;
drop policy if exists "editores ven sonidos anteriores" on public.sound_versions;
create policy "editores ven sonidos anteriores" on public.sound_versions for select to authenticated
  using (public.is_editor());
drop policy if exists "editores ven cambios de sonidos" on public.sound_meta;
create policy "editores ven cambios de sonidos" on public.sound_meta for select to authenticated
  using (public.is_editor());

create or replace function public.settings_track_sounds()
returns trigger language plpgsql security definer set search_path = public as $fn$
declare k text; ov text; nv text; m record;
begin
  if tg_op <> 'UPDATE' then return new; end if;
  if new.key = 'samples' then
    for k in select jsonb_object_keys(coalesce(old.value, '{}'::jsonb) || coalesce(new.value, '{}'::jsonb)) loop
      ov := old.value ->> k;
      nv := new.value ->> k;
      if ov is distinct from nv then
        select updated_at, updated_by into m from sound_meta where skey = k;
        if ov is not null then
          insert into sound_versions (skey, data, edited_at, edited_by)
            values (k, ov, m.updated_at, m.updated_by);
          delete from sound_versions where skey = k
            and id not in (select id from sound_versions where skey = k order by id desc limit 3);
        end if;
        insert into sound_meta (skey, updated_at, updated_by) values (k, now(), auth.uid())
          on conflict (skey) do update set updated_at = excluded.updated_at, updated_by = excluded.updated_by;
      end if;
    end loop;
  elsif new.key = 'instruments' and new.value is distinct from old.value then
    select updated_at, updated_by into m from sound_meta where skey = '@instruments';
    insert into sound_versions (skey, data, edited_at, edited_by)
      values ('@instruments', old.value::text, m.updated_at, m.updated_by);
    delete from sound_versions where skey = '@instruments'
      and id not in (select id from sound_versions where skey = '@instruments' order by id desc limit 10);
    insert into sound_meta (skey, updated_at, updated_by) values ('@instruments', now(), auth.uid())
      on conflict (skey) do update set updated_at = excluded.updated_at, updated_by = excluded.updated_by;
  end if;
  return new;
end $fn$;

drop trigger if exists settings_track_sounds on public.settings;
create trigger settings_track_sounds before update on public.settings
  for each row execute function public.settings_track_sounds();

create or replace function public.member_label(uid uuid)
returns text language sql stable security definer set search_path = public as $fn$
  select coalesce(nullif(i.display_name, ''), m.username)
  from members m left join invites i on i.username = m.username
  where m.user_id = uid
$fn$;
revoke all on function public.member_label(uuid) from public, anon;

-- Último cambio de cada sonido (solo editores)
create or replace function public.sound_changes()
returns table (skey text, updated_at timestamptz, editor text)
language sql stable security definer set search_path = public as $fn$
  select s.skey, s.updated_at, public.member_label(s.updated_by)
  from sound_meta s where public.is_editor()
$fn$;

-- Versiones anteriores de un sonido (solo editores)
create or replace function public.sound_history(sk text)
returns table (id bigint, edited_at timestamptz, editor text, saved_at timestamptz, kb int)
language sql stable security definer set search_path = public as $fn$
  select v.id, v.edited_at, public.member_label(v.edited_by), v.saved_at, (length(v.data) * 3 / 4 / 1024)::int
  from sound_versions v
  where v.skey = sk and public.is_editor()
  order by v.id desc
$fn$;

revoke all on function public.sound_changes() from public, anon;
revoke all on function public.sound_history(text) from public, anon;
grant execute on function public.sound_changes(), public.sound_history(text) to authenticated;
