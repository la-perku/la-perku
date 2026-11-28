-- Ejecuta esto si ya habías corrido schema.sql antes del 28/11/2026.
-- ── Permisos de la Data API ──────────────────────────────────────────────
-- Los proyectos nuevos de Supabase ya no exponen las tablas automáticamente:
-- hay que darlas de alta para los usuarios con sesión (las reglas RLS de abajo
-- siguen decidiendo qué puede ver y hacer cada uno).
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.songs, public.settings, public.invites to authenticated;
grant select, delete on public.members to authenticated;
grant execute on function public.my_role(), public.is_member(), public.is_admin() to authenticated;
