-- Ranking Fórmula do Ego — rode este arquivo inteiro no Supabase (SQL Editor).
-- Regra de ouro: TODO MUNDO lê, SÓ O EDITOR escreve. Isso é garantido aqui no banco.

create table if not exists public.jogadores (
  id         uuid primary key default gen_random_uuid(),
  nome       text not null check (char_length(nome) between 1 and 40),
  valor      bigint not null default 0 check (valor >= 0),
  time_id    text,
  criado_em  timestamptz not null default now()
);

create table if not exists public.historico (
  id              bigint generated always as identity primary key,
  jogador_id      uuid not null references public.jogadores(id) on delete cascade,
  valor_anterior  bigint not null,
  valor_novo      bigint not null,
  criado_em       timestamptz not null default now()
);

create table if not exists public.propostas (
  id          uuid primary key default gen_random_uuid(),
  jogador_id  uuid not null references public.jogadores(id) on delete cascade,
  primeira    boolean not null default false,   -- 1ª proposta: sem opção "manter"
  opcao_a     text not null,                    -- id de um time (na 2ª em diante: o time atual = "manter")
  opcao_b     text not null,                    -- id de um time (o proposto)
  escolha     text,
  status      text not null default 'aberta' check (status in ('aberta','resolvida')),
  criado_em   timestamptz not null default now()
);

-- Quem é editor. Ninguém lê/escreve essa tabela pela API (RLS ligado e sem policy).
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admins enable row level security;

create or replace function public.sou_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
grant execute on function public.sou_admin() to anon, authenticated;

-- Leitura pública, escrita só do editor.
alter table public.jogadores enable row level security;
alter table public.historico enable row level security;
alter table public.propostas enable row level security;

drop policy if exists "todos leem jogadores" on public.jogadores;
drop policy if exists "editor escreve jogadores" on public.jogadores;
drop policy if exists "todos leem historico" on public.historico;
drop policy if exists "todos leem propostas" on public.propostas;
drop policy if exists "editor escreve propostas" on public.propostas;

create policy "todos leem jogadores" on public.jogadores for select to anon, authenticated using (true);
create policy "editor escreve jogadores" on public.jogadores for all to authenticated
  using (public.sou_admin()) with check (public.sou_admin());
create policy "todos leem historico" on public.historico for select to anon, authenticated using (true);
create policy "todos leem propostas" on public.propostas for select to anon, authenticated using (true);
create policy "editor escreve propostas" on public.propostas for all to authenticated
  using (public.sou_admin()) with check (public.sou_admin());
-- historico: ninguém escreve direto; só as funções abaixo.

-- Muda o valor E registra no histórico, tudo de uma vez.
create or replace function public.definir_valor(p_jogador uuid, p_valor bigint)
returns void language plpgsql security definer set search_path = '' as $$
declare v_ant bigint;
begin
  if not public.sou_admin() then raise exception 'sem permissão'; end if;
  if p_valor < 0 then raise exception 'valor inválido'; end if;
  select valor into v_ant from public.jogadores where id = p_jogador for update;
  if not found then raise exception 'jogador não encontrado'; end if;
  if v_ant = p_valor then return; end if;
  update public.jogadores set valor = p_valor where id = p_jogador;
  insert into public.historico (jogador_id, valor_anterior, valor_novo) values (p_jogador, v_ant, p_valor);
end $$;

-- Registra a escolha do jogador numa proposta e já coloca ele no time escolhido.
create or replace function public.resolver_proposta(p_proposta uuid, p_escolha text)
returns void language plpgsql security definer set search_path = '' as $$
declare v public.propostas;
begin
  if not public.sou_admin() then raise exception 'sem permissão'; end if;
  select * into v from public.propostas where id = p_proposta for update;
  if not found or v.status <> 'aberta' then raise exception 'proposta não está aberta'; end if;
  if p_escolha not in (v.opcao_a, v.opcao_b) then raise exception 'escolha inválida'; end if;
  update public.propostas set escolha = p_escolha, status = 'resolvida' where id = p_proposta;
  update public.jogadores set time_id = p_escolha where id = v.jogador_id;
end $$;

revoke execute on function public.definir_valor(uuid, bigint) from public, anon;
revoke execute on function public.resolver_proposta(uuid, text) from public, anon;
grant execute on function public.definir_valor(uuid, bigint) to authenticated;
grant execute on function public.resolver_proposta(uuid, text) to authenticated;

-- Tempo real: o site recebe as mudanças sem recarregar.
do $$ begin alter publication supabase_realtime add table public.jogadores; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.historico; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.propostas; exception when duplicate_object then null; end $$;

-- DEPOIS de criar o usuário do Kuromi (Authentication > Users > Add user, com "Auto Confirm"),
-- rode isto trocando o e-mail:
--   insert into public.admins (user_id) select id from auth.users where email = 'EMAIL_DO_KUROMI';
