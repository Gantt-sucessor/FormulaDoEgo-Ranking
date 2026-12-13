-- Rode DEPOIS do schema.sql (SQL Editor > New query > Run). Pode rodar uma vez só.
-- Adiciona: foto do jogador, descrição editável dos times e o "armário" de fotos.

alter table public.jogadores add column if not exists foto_url text;

-- Descrição de cada time, editada pelo Kuromi (se não houver linha, o site usa o texto padrão).
create table if not exists public.times_config (
  time_id        text primary key,
  descricao      text not null default '' check (char_length(descricao) <= 400),
  atualizado_em  timestamptz not null default now()
);
alter table public.times_config enable row level security;
drop policy if exists "todos leem times_config" on public.times_config;
drop policy if exists "editor escreve times_config" on public.times_config;
create policy "todos leem times_config" on public.times_config for select to anon, authenticated using (true);
create policy "editor escreve times_config" on public.times_config for all to authenticated
  using (public.sou_admin()) with check (public.sou_admin());
do $$ begin alter publication supabase_realtime add table public.times_config; exception when duplicate_object then null; end $$;

-- Fotos dos jogadores: qualquer um VÊ (pelo link), só o editor ENVIA/TROCA/APAGA.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 1048576, array['image/jpeg'])
on conflict (id) do nothing;

drop policy if exists "editor envia fotos" on storage.objects;
drop policy if exists "editor troca fotos" on storage.objects;
drop policy if exists "editor apaga fotos" on storage.objects;
create policy "editor envia fotos" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and public.sou_admin());
create policy "editor troca fotos" on storage.objects for update to authenticated
  using (bucket_id = 'fotos' and public.sou_admin());
create policy "editor apaga fotos" on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and public.sou_admin());
