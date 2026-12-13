// Dados de verdade: Supabase (banco + tempo real + login).
// Quem só olha (anônimo) apenas LÊ. Escrever exige estar logado como editor — e isso
// é garantido pelo banco (veja supabase/schema.sql), não só pela tela.
import { createClient } from '@supabase/supabase-js';
import { criarBase, estadoInicial } from './base.js';

let sb; // criado em iniciar() — só existe se as chaves estiverem no .env

const base = criarBase({ ...estadoInicial });

async function carregar() {
  const [j, h, p] = await Promise.all([
    sb.from('jogadores').select('*'),
    sb.from('historico').select('*').order('criado_em', { ascending: false }).limit(60),
    sb.from('propostas').select('*').order('criado_em', { ascending: false }).limit(100),
  ]);
  const erro = j.error || h.error || p.error;
  if (erro) {
    base.set({ carregando: false, erro: 'Não consegui carregar o ranking. Tentando de novo…' });
    return;
  }
  base.set({
    carregando: false,
    erro: null,
    jogadores: j.data.map((x) => ({ ...x, valor: Number(x.valor) })),
    historico: h.data.map((x) => ({ ...x, valor_anterior: Number(x.valor_anterior), valor_novo: Number(x.valor_novo) })),
    propostas: p.data,
  });
}

let timer = null;
const agendar = () => {
  clearTimeout(timer);
  timer = setTimeout(carregar, 150);
};

async function atualizarSessao(session) {
  if (!session) return base.set({ sessao: { logado: false, email: null } });
  const { data } = await sb.rpc('sou_admin');
  base.set({ sessao: { logado: data === true, email: session.user.email } });
}

function iniciar() {
  sb = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true },
  });
  carregar();
  sb.channel('ranking')
    .on('postgres_changes', { event: '*', schema: 'public' }, agendar)
    .subscribe((status) => {
      base.set({ aoVivo: status === 'SUBSCRIBED' });
      if (status === 'SUBSCRIBED') carregar(); // pega o que mudou enquanto estava desconectado
    });
  // Celular dormindo: ao voltar para a aba, recarrega.
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && carregar());
  setInterval(carregar, 60_000); // rede de segurança
  sb.auth.getSession().then(({ data }) => atualizarSessao(data.session));
  sb.auth.onAuthStateChange((_e, session) => setTimeout(() => atualizarSessao(session), 0));
}

const traduzir = (e) => {
  const m = e?.message || '';
  if (e?.code === '42501' || /permiss|row-level|sem permiss/i.test(m)) return 'Você não tem permissão para editar.';
  return m || 'Não foi possível salvar.';
};
async function exec(promessa) {
  const { error } = await promessa;
  if (error) throw new Error(traduzir(error));
  await carregar();
}

export const store = {
  modo: 'supabase',
  ...base,
  iniciar,
  async entrar(email, senha) {
    const { error } = await sb.auth.signInWithPassword({ email, password: senha });
    if (error) throw new Error('E-mail ou senha incorretos.');
    const { data } = await sb.rpc('sou_admin');
    if (data !== true) {
      await sb.auth.signOut();
      throw new Error('Essa conta não é de editor.');
    }
  },
  sair: () => sb.auth.signOut(),
  salvarValor: (id, valor) => exec(sb.rpc('definir_valor', { p_jogador: id, p_valor: valor })),
  adicionarJogador: ({ nome, valor, time_id }) =>
    exec(sb.from('jogadores').insert({ nome, valor, time_id: time_id || null })),
  editarJogador: (id, campos) => exec(sb.from('jogadores').update(campos).eq('id', id)),
  removerJogador: (id) => exec(sb.from('jogadores').delete().eq('id', id)),
  criarProposta: (p) => exec(sb.from('propostas').insert(p)),
  resolverProposta: (id, escolha) => exec(sb.rpc('resolver_proposta', { p_proposta: id, p_escolha: escolha })),
  removerProposta: (id) => exec(sb.from('propostas').delete().eq('id', id)),
};
