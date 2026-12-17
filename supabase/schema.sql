-- Litoteca: esquema para Supabase. Pegar completo en SQL Editor y ejecutar una vez.

-- Piedras que cada usuario suma a su colección
create table if not exists public.ejemplares (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nombre text not null check (char_length(nombre) between 1 and 80),
  lugar text check (char_length(lugar) <= 120),
  notas text check (char_length(notas) <= 600),
  foto_path text,
  ia jsonb,
  creado timestamptz not null default now()
);
create index if not exists ejemplares_user_idx on public.ejemplares (user_id, creado desc);

alter table public.ejemplares enable row level security;

create policy "ver lo propio" on public.ejemplares
  for select using (user_id = auth.uid());
create policy "sumar lo propio" on public.ejemplares
  for insert with check (user_id = auth.uid());
create policy "editar lo propio" on public.ejemplares
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "quitar lo propio" on public.ejemplares
  for delete using (user_id = auth.uid());

-- Registro de pedidos a la IA, para poner un tope diario por usuario.
-- Solo se puede leer y agregar: sin update ni delete, así el tope no se puede saltear.
create table if not exists public.identificaciones (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  creado timestamptz not null default now()
);
create index if not exists identificaciones_user_idx on public.identificaciones (user_id, creado desc);

alter table public.identificaciones enable row level security;

create policy "ver lo propio" on public.identificaciones
  for select using (user_id = auth.uid());
create policy "registrar lo propio" on public.identificaciones
  for insert with check (user_id = auth.uid());

-- Fotos: bucket privado, cada usuario solo accede a su carpeta <user_id>/...
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', false, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "fotos: ver las propias" on storage.objects
  for select using (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "fotos: subir a la carpeta propia" on storage.objects
  for insert with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "fotos: borrar las propias" on storage.objects
  for delete using (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);
