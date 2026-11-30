-- Videos tutoriales para clientes + video de bienvenida en el primer acceso.
--
-- El equipo sube los videos desde el dashboard (Tutoriales). Los clientes no
-- leen la tabla directamente: /panel la consulta en el servidor con el service
-- role, igual que el resto de sus datos, y entrega URLs firmadas del bucket.

alter table public.client_contacts
  add column if not exists welcome_video_seen_at timestamptz;

comment on column public.client_contacts.welcome_video_seen_at is 'Cuándo vio (o cerró) el video de bienvenida. Null = aún no se le muestra.';

create table if not exists public.client_videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  storage_path text not null,
  is_welcome boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz default now()
);

comment on table public.client_videos is 'Tutoriales en video visibles para todos los clientes en /panel. Un solo video puede ser el de bienvenida.';

-- Solo una fila puede ser el video de bienvenida.
create unique index if not exists client_videos_one_welcome_idx
  on public.client_videos (is_welcome)
  where is_welcome;

alter table public.client_videos enable row level security;

drop policy if exists "auth all client_videos" on public.client_videos;
create policy "auth all client_videos" on public.client_videos
  for all to authenticated
  using (is_team_member())
  with check (is_team_member());

-- Bucket privado: se sirve con URLs firmadas. Las subidas usan URLs firmadas
-- de subida generadas por el servidor, así que no hacen falta policies de storage.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('client-videos', 'client-videos', false, 524288000, array['video/mp4','video/webm','video/quicktime'])
on conflict (id) do nothing;
