// Dados de verdade: Supabase (banco + tempo real + login).
// Quem só olha (anônimo) apenas LÊ. Escrever exige estar logado como editor — e isso
// é garantido pelo banco (veja supabase/schema.sql), não só pela tela.
import { createClient } from '@supabase/supabase-js';
import { criarBase, estadoInicial } from './base.js';

let sb; // criado em iniciar() — só existe se as chaves estiverem no .env

const base = criarBase({ ...estadoInicial });

async function carregar() {
  const [j, h, p, c, t, a] = await Promise.all([
    sb.from('jogadores').select('*'),
    sb.from('historico').select('*').order('criado_em', { ascending: false }).limit(60),
    sb.from('propostas').select('*').order('criado_em', { ascending: false }).limit(100),
    sb.from('times_config').select('*'), // se a migração 02 ainda não rodou, só ignora
    sb.from('transferencias').select('*').order('criado_em', { ascending: false }).limit(60), // idem (migração 03)
    sb.from('avisos').select('*').order('criado_em', { ascending: false }).limit(60), // idem (migração 06)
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
    transferencias: t.error ? [] : t.data,
    avisos: a.error ? [] : a.data,
    descricoes: c.error ? {} : Object.fromEntries(c.data.map((x) => [x.time_id, x.descricao])),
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

// Quadro "Últimas atualizações": cada tipo de item mora numa tabela e tem um campo de texto.
const QUADRO = { valor: ['historico', 'motivo'], time: ['transferencias', 'motivo'], aviso: ['avisos', 'texto'] };

// Sem a permissão (SQL 06), o banco não dá erro: só não muda nada. Por isso confere se voltou alguma linha.
async function mexer(consulta) {
  const { data, error } = await consulta.select('id');
  if (error || !data.length) throw new Error(error ? traduzir(error) : 'Nada mudou. Confira se o SQL 06 foi rodado.');
  await carregar();
}

const PASTA = '/storage/v1/object/public/fotos/';
const caminhoDaFoto = (url) => (url && url.includes(PASTA) ? url.split(PASTA)[1] : null);

async function enviarFoto(blob) {
  const caminho = `${crypto.randomUUID()}.jpg`;
  const { error } = await sb.storage.from('fotos').upload(caminho, blob, { contentType: 'image/jpeg', cacheControl: '31536000' });
  if (error) throw new Error(traduzir(error));
  return sb.storage.from('fotos').getPublicUrl(caminho).data.publicUrl;
}
// Apagar o arquivo antigo é "melhor esforço": se falhar, não atrapalha o resto.
const apagarFoto = (url) => {
  const c = caminhoDaFoto(url);
  return c ? sb.storage.from('fotos').remove([c]).catch(() => {}) : null;
};
const fotoAtual = (id) => store.get().jogadores.find((j) => j.id === id)?.foto_url;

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
  salvarValor: (id, valor, motivo = '') =>
    exec(sb.rpc('definir_valor', { p_jogador: id, p_valor: valor, ...(motivo.trim() ? { p_motivo: motivo.trim() } : {}) })),
  async adicionarJogador({ nome, valor, time_id, foto }) {
    const foto_url = foto ? await enviarFoto(foto) : null;
    try {
      await exec(sb.from('jogadores').insert({ nome, valor, time_id: time_id || null, foto_url }));
    } catch (e) {
      apagarFoto(foto_url);
      throw e;
    }
  },
  async trocarFoto(id, foto) {
    const antiga = fotoAtual(id);
    const foto_url = foto ? await enviarFoto(foto) : null;
    try {
      await exec(sb.from('jogadores').update({ foto_url }).eq('id', id));
    } catch (e) {
      apagarFoto(foto_url);
      throw e;
    }
    apagarFoto(antiga);
  },
  publicarAviso: (texto) => exec(sb.from('avisos').insert({ texto: texto.trim() })),
  editarItem(tipo, id, texto) {
    const [tabela, campo] = QUADRO[tipo];
    return mexer(sb.from(tabela).update({ [campo]: texto.trim() || null }).eq('id', id));
  },
  apagarItem: (tipo, id) => mexer(sb.from(QUADRO[tipo][0]).delete().eq('id', id)),
  salvarDescricao: (time_id, texto) =>
    exec(
      texto.trim()
        ? sb.from('times_config').upsert({ time_id, descricao: texto.trim(), atualizado_em: new Date().toISOString() })
        : sb.from('times_config').delete().eq('time_id', time_id),
    ),
  editarJogador: (id, campos) => exec(sb.from('jogadores').update(campos).eq('id', id)),
  async trocarTime(id, time_id) {
    const r = await sb.rpc('trocar_time', { p_jogador: id, p_time: time_id || '' });
    // Se o SQL 03 ainda não foi rodado, troca direto (só não fica no histórico).
    if (r.error?.code === 'PGRST202') return exec(sb.from('jogadores').update({ time_id: time_id || null }).eq('id', id));
    if (r.error) throw new Error(traduzir(r.error));
    await carregar();
  },
  async removerJogador(id) {
    const antiga = fotoAtual(id);
    await exec(sb.from('jogadores').delete().eq('id', id));
    apagarFoto(antiga);
  },
  criarProposta: (p) => exec(sb.from('propostas').insert(p)),
  resolverProposta: (id, escolha) => exec(sb.rpc('resolver_proposta', { p_proposta: id, p_escolha: escolha })),
  removerProposta: (id) => exec(sb.from('propostas').delete().eq('id', id)),
};
