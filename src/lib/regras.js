import { TIMES } from '../data/times.js';

/** Maior valor primeiro; empate desempata por nome (assim a ordem nunca "pisca"). */
export const ordenar = (jogadores) =>
  [...jogadores].sort((a, b) => b.valor - a.valor || a.nome.localeCompare(b.nome, 'pt-BR'));

/** Soma dos valores dos jogadores de cada time, do maior para o menor. */
export function classificacaoTimes(jogadores) {
  return TIMES.map((time) => {
    const membros = ordenar(jogadores.filter((j) => j.time_id === time.id));
    return { time, membros, total: membros.reduce((s, j) => s + j.valor, 0) };
  }).sort((a, b) => b.total - a.total || a.time.nome.localeCompare(b.time.nome, 'pt-BR'));
}

/** Quanto o valor do jogador sobe se ele escolher esta opção (o "manter" não tem oferta). */
export const bonusDaEscolha = (proposta, escolha) =>
  Number(escolha === proposta.opcao_a ? proposta.oferta_a : proposta.oferta_b) || 0;

/**
 * Monta as 2 opções de uma proposta.
 * - Jogador sem time (1ª proposta): escolhe entre dois times propostos.
 * - Jogador já em time: escolhe entre MANTER o time atual ou TROCAR pelo time proposto.
 */
export function montarOpcoes(jogador, timeA, timeB) {
  if (!jogador.time_id) return { primeira: true, opcao_a: timeA, opcao_b: timeB };
  return { primeira: false, opcao_a: jogador.time_id, opcao_b: timeA };
}
