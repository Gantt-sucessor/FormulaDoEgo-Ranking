-- Rode DEPOIS do 03. Pode rodar mais de uma vez (se já rodou antes, rode de novo: ele atualiza a regra).
-- 1) Guarda o ajuste de valor de cada time numa proposta (positivo = oferece; negativo = o jogador perde).
-- 2) Quando o jogador decide, a troca de time é registrada e o valor dele SOBE sozinho pela oferta escolhida
--    (o aumento também aparece em "Últimas atualizações"). "Manter" não tem oferta.

alter table public.propostas add column if not exists oferta_a bigint not null default 0;
alter table public.propostas add column if not exists oferta_b bigint not null default 0;

create or replace function public.resolver_proposta(p_proposta uuid, p_escolha text)
returns void language plpgsql security definer set search_path = '' as $$
declare v public.propostas; v_bonus bigint; v_valor bigint;
begin
  if not public.sou_admin() then raise exception 'sem permissão'; end if;
  select * into v from public.propostas where id = p_proposta for update;
  if not found or v.status <> 'aberta' then raise exception 'proposta não está aberta'; end if;
  if p_escolha not in (v.opcao_a, v.opcao_b) then raise exception 'escolha inválida'; end if;
  v_bonus := case when p_escolha = v.opcao_a then v.oferta_a else v.oferta_b end;
  update public.propostas set escolha = p_escolha, status = 'resolvida' where id = p_proposta;
  perform public.trocar_time(v.jogador_id, p_escolha);
  if v_bonus <> 0 then -- positivo sobe, negativo desce (nunca abaixo de zero)
    select valor into v_valor from public.jogadores where id = v.jogador_id;
    perform public.definir_valor(v.jogador_id, greatest(0, v_valor + v_bonus));
  end if;
end $$;
