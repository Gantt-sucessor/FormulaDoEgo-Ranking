-- Rode DEPOIS do 04. Pode rodar mais de uma vez.
-- 1) "Motivo" nas mudanças de valor (ex.: Derrota, Lesão) — aparece no ranking e em "Últimas atualizações".
-- 2) Propostas podem ter ajuste NEGATIVO (o jogador perde valor ao aceitar).

alter table public.historico add column if not exists motivo text check (motivo is null or char_length(motivo) <= 60);

-- O ajuste da proposta agora pode ser negativo.
alter table public.propostas drop constraint if exists propostas_oferta_a_check;
alter table public.propostas drop constraint if exists propostas_oferta_b_check;

-- definir_valor passa a aceitar um motivo opcional.
drop function if exists public.definir_valor(uuid, bigint);
create or replace function public.definir_valor(p_jogador uuid, p_valor bigint, p_motivo text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare v_ant bigint;
begin
  if not public.sou_admin() then raise exception 'sem permissão'; end if;
  if p_valor < 0 then raise exception 'valor inválido'; end if;
  select valor into v_ant from public.jogadores where id = p_jogador for update;
  if not found then raise exception 'jogador não encontrado'; end if;
  if v_ant = p_valor then return; end if;
  update public.jogadores set valor = p_valor where id = p_jogador;
  insert into public.historico (jogador_id, valor_anterior, valor_novo, motivo)
  values (p_jogador, v_ant, p_valor, nullif(trim(p_motivo), ''));
end $$;
revoke execute on function public.definir_valor(uuid, bigint, text) from public, anon;
grant execute on function public.definir_valor(uuid, bigint, text) to authenticated;
