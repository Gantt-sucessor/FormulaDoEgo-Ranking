-- Rode DEPOIS do 02. Registra toda troca de time (para aparecer em "Últimas atualizações").

create table if not exists public.transferencias (
  id             bigint generated always as identity primary key,
  jogador_id     uuid not null references public.jogadores(id) on delete cascade,
  time_anterior  text,
  time_novo      text,
  criado_em      timestamptz not null default now()
);
alter table public.transferencias enable row level security;
drop policy if exists "todos leem transferencias" on public.transferencias;
create policy "todos leem transferencias" on public.transferencias for select to anon, authenticated using (true);
-- ninguém escreve direto: só pelas funções abaixo.
do $$ begin alter publication supabase_realtime add table public.transferencias; exception when duplicate_object then null; end $$;

-- Troca o time do jogador E registra, de uma vez. (p_time vazio = sem time)
create or replace function public.trocar_time(p_jogador uuid, p_time text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_ant text; v_novo text := nullif(p_time, '');
begin
  if not public.sou_admin() then raise exception 'sem permissão'; end if;
  select time_id into v_ant from public.jogadores where id = p_jogador for update;
  if not found then raise exception 'jogador não encontrado'; end if;
  if v_ant is not distinct from v_novo then return; end if;
  update public.jogadores set time_id = v_novo where id = p_jogador;
  insert into public.transferencias (jogador_id, time_anterior, time_novo) values (p_jogador, v_ant, v_novo);
end $$;

-- Resolver proposta agora usa trocar_time (assim a troca também fica registrada).
create or replace function public.resolver_proposta(p_proposta uuid, p_escolha text)
returns void language plpgsql security definer set search_path = '' as $$
declare v public.propostas;
begin
  if not public.sou_admin() then raise exception 'sem permissão'; end if;
  select * into v from public.propostas where id = p_proposta for update;
  if not found or v.status <> 'aberta' then raise exception 'proposta não está aberta'; end if;
  if p_escolha not in (v.opcao_a, v.opcao_b) then raise exception 'escolha inválida'; end if;
  update public.propostas set escolha = p_escolha, status = 'resolvida' where id = p_proposta;
  perform public.trocar_time(v.jogador_id, p_escolha);
end $$;

revoke execute on function public.trocar_time(uuid, text) from public, anon;
grant execute on function public.trocar_time(uuid, text) to authenticated;
