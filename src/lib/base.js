// Mini "store" compatível com useSyncExternalStore do React.
export function criarBase(inicial) {
  let estado = inicial;
  const ouvintes = new Set();
  return {
    get: () => estado,
    set(parcial) {
      estado = { ...estado, ...parcial };
      ouvintes.forEach((f) => f());
    },
    subscribe(f) {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
  };
}

export const estadoInicial = {
  carregando: true,
  erro: null,
  aoVivo: false,
  jogadores: [],
  historico: [],
  propostas: [],
  transferencias: [], // trocas de time: { jogador_id, time_anterior, time_novo, criado_em }
  avisos: [], // recados escritos pelo editor: { id, texto, criado_em }
  descricoes: {}, // { time_id: texto } escrito pelo editor
  sessao: { logado: false, email: null },
};
