// MODO DEMONSTRAÇÃO: guarda tudo no navegador (localStorage) e avisa as outras abas
// do mesmo navegador em tempo real. Serve para testar o visual e o fluxo sem Supabase.
// Senha do editor no modo demo: "demo".
import { criarBase, estadoInicial } from './base.js';
import { blobParaDataUrl } from './foto.js';
import { bonusDaEscolha } from './regras.js';

const KEY = 'fde-ranking-demo-v1';
const SESSAO = 'fde-ranking-demo-editor';
const canal = 'BroadcastChannel' in globalThis ? new BroadcastChannel(KEY) : null;
const base = criarBase({ ...estadoInicial });

const agora = () => new Date().toISOString();
const uid = () => crypto.randomUUID();

function semente() {
  const lista = [
    ['Barou', 100_000_000, 'bastard'],
    ['Nagi', 88_000_000, 'pxg'],
    ['Bachira', 66_000_000, 'ubers'],
    ['Isagi', 50_000_000, 'berserk'],
    ['Kunigami', 47_000_000, 'barcha'],
    ['Reo', 40_000_000, 'lareal'],
    ['Rin', 36_000_000, 'ajajax'],
    ['Chigiri', 30_000_000, 'bolos'],
    ['Yukimiya', 29_000_000, 'manshine'],
    ['Gagamaru', 28_000_000, null],
  ];
  return {
    jogadores: lista.map(([nome, valor, time_id]) => ({ id: uid(), nome, valor, time_id, criado_em: agora() })),
    historico: [],
    propostas: [],
    transferencias: [],
    avisos: [],
    descricoes: {},
  };
}

function ler() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d?.jogadores) return d;
  } catch { /* começa do zero */ }
  const d = semente();
  localStorage.setItem(KEY, JSON.stringify(d));
  return d;
}

function aplicar(d) {
  base.set({
    carregando: false,
    erro: null,
    aoVivo: true,
    jogadores: d.jogadores,
    historico: [...d.historico].sort((a, b) => b.criado_em.localeCompare(a.criado_em)).slice(0, 60),
    propostas: [...d.propostas].sort((a, b) => b.criado_em.localeCompare(a.criado_em)),
    transferencias: [...(d.transferencias ?? [])].sort((a, b) => b.criado_em.localeCompare(a.criado_em)).slice(0, 60),
    avisos: [...(d.avisos ?? [])].sort((a, b) => b.criado_em.localeCompare(a.criado_em)).slice(0, 60),
    descricoes: d.descricoes ?? {},
  });
}

function moverDeTime(d, jogadorId, novo) {
  const j = d.jogadores.find((x) => x.id === jogadorId);
  novo = novo || null;
  if (!j || (j.time_id ?? null) === novo) return;
  (d.transferencias ??= []).push({ id: uid(), jogador_id: jogadorId, time_anterior: j.time_id ?? null, time_novo: novo, criado_em: agora() });
  j.time_id = novo;
}

async function mutar(fn) {
  const d = ler();
  fn(d);
  localStorage.setItem(KEY, JSON.stringify(d));
  canal?.postMessage('mudou');
  aplicar(d);
}

function iniciar() {
  aplicar(ler());
  if (canal) canal.onmessage = () => aplicar(ler());
  window.addEventListener('storage', (e) => e.key === KEY && aplicar(ler()));
  if (sessionStorage.getItem(SESSAO)) base.set({ sessao: { logado: true, email: 'editor (demo)' } });
}

const QUADRO = { valor: ['historico', 'motivo'], time: ['transferencias', 'motivo'], aviso: ['avisos', 'texto'] };

export const store = {
  modo: 'demo',
  ...base,
  iniciar,
  async entrar(_email, senha) {
    if (senha !== 'demo') throw new Error('No modo demonstração a senha é "demo".');
    sessionStorage.setItem(SESSAO, '1');
    base.set({ sessao: { logado: true, email: 'editor (demo)' } });
  },
  async sair() {
    sessionStorage.removeItem(SESSAO);
    base.set({ sessao: { logado: false, email: null } });
  },
  salvarValor: (id, valor, motivo = '') =>
    mutar((d) => {
      const j = d.jogadores.find((x) => x.id === id);
      if (!j || valor === j.valor) return;
      d.historico.push({ id: uid(), jogador_id: id, valor_anterior: j.valor, valor_novo: valor, motivo: motivo.trim() || null, criado_em: agora() });
      j.valor = valor;
    }),
  async adicionarJogador({ nome, valor, time_id, foto }) {
    const foto_url = foto ? await blobParaDataUrl(foto) : null;
    await mutar((d) => d.jogadores.push({ id: uid(), nome, valor, time_id: time_id || null, foto_url, criado_em: agora() }));
  },
  async trocarFoto(id, foto) {
    const foto_url = foto ? await blobParaDataUrl(foto) : null;
    await mutar((d) => Object.assign(d.jogadores.find((x) => x.id === id) || {}, { foto_url }));
  },
  publicarAviso: (texto) => mutar((d) => (d.avisos ??= []).push({ id: uid(), texto: texto.trim(), criado_em: agora() })),
  editarItem: (tipo, id, texto) =>
    mutar((d) => {
      const [tabela, campo] = QUADRO[tipo];
      const item = d[tabela]?.find((x) => x.id === id);
      if (item) item[campo] = texto.trim() || null;
    }),
  apagarItem: (tipo, id) =>
    mutar((d) => {
      const [tabela] = QUADRO[tipo];
      d[tabela] = (d[tabela] ?? []).filter((x) => x.id !== id);
    }),
  salvarDescricao: (time_id, texto) =>
    mutar((d) => {
      d.descricoes ??= {};
      if (texto.trim()) d.descricoes[time_id] = texto.trim();
      else delete d.descricoes[time_id];
    }),
  editarJogador: (id, campos) =>
    mutar((d) => Object.assign(d.jogadores.find((x) => x.id === id) || {}, campos)),
  trocarTime: (id, time_id) => mutar((d) => moverDeTime(d, id, time_id)),
  removerJogador: (id) =>
    mutar((d) => {
      d.jogadores = d.jogadores.filter((x) => x.id !== id);
      d.historico = d.historico.filter((x) => x.jogador_id !== id);
      d.propostas = d.propostas.filter((x) => x.jogador_id !== id);
      d.transferencias = (d.transferencias ?? []).filter((x) => x.jogador_id !== id);
    }),
  criarProposta: (p) =>
    mutar((d) => d.propostas.push({ id: uid(), status: 'aberta', escolha: null, criado_em: agora(), ...p })),
  resolverProposta: (id, escolha) =>
    mutar((d) => {
      const p = d.propostas.find((x) => x.id === id);
      if (!p || p.status !== 'aberta') return;
      p.status = 'resolvida';
      p.escolha = escolha;
      moverDeTime(d, p.jogador_id, escolha);
      const bonus = bonusDaEscolha(p, escolha);
      const j = d.jogadores.find((x) => x.id === p.jogador_id);
      if (j && bonus !== 0) {
        const novo = Math.max(0, j.valor + bonus);
        if (novo !== j.valor) d.historico.push({ id: uid(), jogador_id: j.id, valor_anterior: j.valor, valor_novo: novo, motivo: null, criado_em: agora() });
        j.valor = novo;
      }
    }),
  removerProposta: (id) => mutar((d) => (d.propostas = d.propostas.filter((x) => x.id !== id))),
};
