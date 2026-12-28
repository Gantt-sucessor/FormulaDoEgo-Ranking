import { TIMES } from '../data/times.js';

/** Maior valor primeiro. Entre empatados, quem foi cadastrado antes é desenhado antes (o nome não conta). */
export const ordenar = (jogadores) =>
  [...jogadores].sort(
    (a, b) => b.valor - a.valor || String(a.criado_em).localeCompare(String(b.criado_em)) || String(a.id).localeCompare(String(b.id)),
  );

/** Posição de cada linha de uma lista já ordenada. Empate divide a posição sem pular números (1, 1, 2...); valor 0 não empata, segue a contagem. */
export const posicoes = (lista) => {
  const p = [];
  lista.forEach((j, i) => p.push(i === 0 ? 1 : p[i - 1] + (j.valor > 0 && lista[i - 1].valor === j.valor ? 0 : 1)));
  return p;
};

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
