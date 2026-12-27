-- Rode DEPOIS do 05. Pode rodar mais de uma vez.
-- Quadro "Últimas atualizações": só o editor escreve recados, edita o texto e apaga itens.

create table if not exists public.avisos (
  id         bigint generated always as identity primary key,
  texto      text not null check (char_length(texto) between 1 and 200),
  criado_em  timestamptz not null default now()
);
alter table public.avisos enable row level security;
drop policy if exists "todos leem avisos" on public.avisos;
drop policy if exists "editor escreve avisos" on public.avisos;
create policy "todos leem avisos" on public.avisos for select to anon, authenticated using (true);
create policy "editor escreve avisos" on public.avisos for all to authenticated
  using (public.sou_admin()) with check (public.sou_admin());
do $$ begin alter publication supabase_realtime add table public.avisos; exception when duplicate_object then null; end $$;

-- Texto também nas trocas de time.
alter table public.transferencias add column if not exists motivo text check (motivo is null or char_length(motivo) <= 60);

drop policy if exists "editor edita historico" on public.historico;
drop policy if exists "editor apaga historico" on public.historico;
drop policy if exists "editor edita transferencias" on public.transferencias;
drop policy if exists "editor apaga transferencias" on public.transferencias;
create policy "editor edita historico" on public.historico for update to authenticated
  using (public.sou_admin()) with check (public.sou_admin());
create policy "editor apaga historico" on public.historico for delete to authenticated
  using (public.sou_admin());
create policy "editor edita transferencias" on public.transferencias for update to authenticated
  using (public.sou_admin()) with check (public.sou_admin());
create policy "editor apaga transferencias" on public.transferencias for delete to authenticated
  using (public.sou_admin());
