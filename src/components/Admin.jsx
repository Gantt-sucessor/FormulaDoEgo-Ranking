import { useEffect, useMemo, useState } from 'react';
import { store } from '../lib/store.js';
import { TIMES } from '../data/times.js';
import { prepararFoto } from '../lib/foto.js';
import Avatar from './Avatar.jsx';
import Escudo from './Escudo.jsx';
import { ordenar, posicoes, montarOpcoes, bonusDaEscolha } from '../lib/regras.js';
import { fmt, fmtPct, lerNumero, lerNumeroComSinal, formatarCampoSinal, pct, sinal } from '../lib/formato.js';
import { CartaoProposta } from './Propostas.jsx';

/** Roda uma ação do store e mostra o erro (se houver) em vez de quebrar a tela. */
function useAcao() {
  const [msg, setMsg] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  async function rodar(fn, ok) {
    setOcupado(true);
    setMsg(null);
    try {
      await fn();
      if (ok) setMsg({ tipo: 'ok', texto: ok });
      return true;
    } catch (e) {
      setMsg({ tipo: 'erro', texto: e.message });
      return false;
    } finally {
      setOcupado(false);
    }
  }
  return { msg, ocupado, rodar };
}
const Aviso = ({ msg }) =>
  msg ? <p role="status" className={`mt-3 text-sm ${msg.tipo === 'ok' ? 'text-ok' : 'text-perigo'}`}>{msg.texto}</p> : null;

const AJUSTES = [
  ['−50%', (v) => v * 0.5], ['−10%', (v) => v * 0.9], ['+10%', (v) => v * 1.1], ['+50%', (v) => v * 1.5], ['×2', (v) => v * 2],
  ['−25%', (v) => v * 0.75], ['−1 mi', (v) => v - 1_000_000], ['−10 mi', (v) => v - 10_000_000], ['+1 mi', (v) => v + 1_000_000], ['+10 mi', (v) => v + 10_000_000],
];

/** Formulário "Atualizar valor do jogador" (igual ao da imagem de referência). */
function Valores({ jogadores }) {
  const lista = useMemo(() => ordenar(jogadores), [jogadores]);
  const colocacao = posicoes(lista);
  const [id, setId] = useState('');
  const [texto, setTexto] = useState('');
  const [motivo, setMotivo] = useState('');
  const [pctTexto, setPctTexto] = useState('');
  const { msg, ocupado, rodar } = useAcao();
  const jogador = lista.find((j) => j.id === id) ?? lista[0];

  // Ao trocar de jogador, o campo começa com o valor atual dele.
  useEffect(() => { if (jogador) setTexto(fmt(jogador.valor)); }, [jogador?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!jogador) return <p className="text-mudo">Cadastre jogadores primeiro (aba Jogadores).</p>;
  const novo = lerNumero(texto);
  const diff = novo - jogador.valor;
  const cor = diff > 0 ? 'text-ok' : diff < 0 ? 'text-perigo' : 'text-texto';
  const pctNum = Number(pctTexto.replace(',', '.')) || 0;
  // Aplica a % em cima do valor que está no campo (direcao: 1 sobe, -1 desce).
  const aplicarPct = (direcao) => setTexto(fmt(Math.max(0, novo * (1 + (direcao * pctNum) / 100))));

  async function aplicar() {
    const ok = await rodar(() => store.salvarValor(jogador.id, novo, motivo), `Valor de ${jogador.nome} atualizado!`);
    if (ok) { setTexto(fmt(novo)); setMotivo(''); }
  }

  return (
    <div className="painel p-4 max-w-xl">
      <h2 className="font-display text-xl uppercase tracking-wider mb-3">Atualizar valor do jogador</h2>
      <label className="rotulo" htmlFor="jg">Jogador</label>
      <select id="jg" className="campo mb-4" value={jogador.id} onChange={(e) => setId(e.target.value)}>
        {lista.map((j, i) => <option key={j.id} value={j.id}>{colocacao[i]}º — {j.nome}</option>)}
      </select>

      <p className="rotulo">Valor anterior</p>
      <p className="valor-digital text-2xl mb-4"><span className="opacity-70 mr-1">$</span>{fmt(jogador.valor)}</p>

      <label className="rotulo" htmlFor="nv">Novo valor</label>
      <div className="flex items-center gap-2">
        <span className={`valor-digital text-3xl ${cor}`}>$</span>
        <input
          id="nv"
          className={`campo valor-digital !text-3xl !py-2 ${cor}`}
          inputMode="numeric"
          value={texto}
          onChange={(e) => setTexto(e.target.value ? fmt(lerNumero(e.target.value)) : '')}
          onKeyDown={(e) => e.key === 'Enter' && diff !== 0 && !ocupado && aplicar()}
        />
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {AJUSTES.map(([nome, f]) => (
          <button key={nome} type="button" className="botao botao-sec botao-mini" onClick={() => setTexto(fmt(Math.max(0, f(novo))))}>{nome}</button>
        ))}
        <button type="button" className="botao botao-sec botao-mini" onClick={() => setTexto(fmt(jogador.valor))}>Desfazer</button>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <label className="rotulo !mb-0" htmlFor="pc">Outra %</label>
        <input
          id="pc"
          className="campo !w-24 !py-1"
          inputMode="decimal"
          placeholder="ex.: 12,5"
          value={pctTexto}
          onChange={(e) => setPctTexto(e.target.value.replace(/[^\d.,]/g, ''))}
        />
        <button type="button" className="botao botao-sec botao-mini" disabled={!pctNum} onClick={() => aplicarPct(1)}>+ Subir</button>
        <button type="button" className="botao botao-sec botao-mini" disabled={!pctNum} onClick={() => aplicarPct(-1)}>− Descer</button>
      </div>
      {diff !== 0 && (
        <span className={`mt-3 inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${diff > 0 ? 'bg-ok/15 text-ok' : 'bg-perigo/15 text-perigo'}`}>
          {fmtPct(pct(jogador.valor, novo))}
        </span>
      )}

      <div className="mt-4">
        <label className="rotulo" htmlFor="mt">Motivo (opcional)</label>
        <input id="mt" className="campo" list="motivos" maxLength={60} value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ex.: Derrota na partida" />
        <datalist id="motivos">
          {['Vitória', 'Derrota', 'Bom desempenho', 'Queda de desempenho', 'Lesão', 'Foi contratado', 'Foi dispensado'].map((m) => <option key={m} value={m} />)}
        </datalist>
        <p className="mt-1 text-xs text-mudo">Aparece no ranking e em "Últimas atualizações" para todo mundo.</p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-linha pt-3">
        <span className="font-bold">Alteração</span>
        <span className={`valor-digital text-lg ${cor}`}>{diff === 0 ? '—' : `${sinal(diff)}$ ${fmt(Math.abs(diff))}`}</span>
      </div>
      <button className="botao mt-4 w-full" disabled={diff === 0 || ocupado} onClick={aplicar}>
        {ocupado ? 'Salvando…' : 'Aplicar no ranking'}
      </button>
      <Aviso msg={msg} />
    </div>
  );
}

function SelectTime({ valor, onChange, vazio = 'Sem time', ...rest }) {
  return (
    <select className="campo" value={valor ?? ''} onChange={(e) => onChange(e.target.value)} {...rest}>
      <option value="">{vazio}</option>
      {TIMES.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
    </select>
  );
}

/** Escolher uma foto (já reduzida e recortada em quadrado antes de enviar). */
function CampoFoto({ foto, onChange, onErro }) {
  const [previa, setPrevia] = useState(null);
  useEffect(() => {
    if (!foto) return setPrevia(null);
    const url = URL.createObjectURL(foto);
    setPrevia(url);
    return () => URL.revokeObjectURL(url);
  }, [foto]);
  async function escolher(e) {
    const arq = e.target.files?.[0];
    e.target.value = '';
    if (!arq) return;
    try {
      onChange(await prepararFoto(arq));
    } catch (err) {
      onErro(err.message);
    }
  }
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-linha-forte bg-black text-[10px] text-mudo">
        {previa ? <img src={previa} alt="Prévia da foto" className="h-full w-full object-cover" /> : 'sem foto'}
      </div>
      <label className="botao botao-sec botao-mini cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-placar">
        {foto ? 'Trocar foto' : 'Escolher foto'}
        <input type="file" accept="image/*" className="sr-only" onChange={escolher} />
      </label>
      {foto && <button type="button" className="botao botao-sec botao-mini" onClick={() => onChange(null)}>Tirar</button>}
    </div>
  );
}

function Jogadores({ jogadores }) {
  const lista = useMemo(() => ordenar(jogadores), [jogadores]);
  const [nome, setNome] = useState('');
  const [valor, setValor] = useState('');
  const [timeId, setTimeId] = useState('');
  const [foto, setFoto] = useState(null);
  const { msg, ocupado, rodar } = useAcao();
  const [erroFoto, setErroFoto] = useState('');

  async function adicionar(e) {
    e.preventDefault();
    setErroFoto('');
    const ok = await rodar(() => store.adicionarJogador({ nome: nome.trim(), valor: lerNumero(valor), time_id: timeId, foto }), 'Jogador adicionado!');
    if (ok) { setNome(''); setValor(''); setTimeId(''); setFoto(null); }
  }

  async function novaFoto(j, arquivo) {
    try {
      const blob = await prepararFoto(arquivo);
      await rodar(() => store.trocarFoto(j.id, blob), `Foto de ${j.nome} atualizada.`);
    } catch (err) {
      setErroFoto(err.message);
    }
  }

  return (
    <div className="max-w-3xl">
      <form onSubmit={adicionar} className="painel p-4 mb-6 grid gap-3 sm:grid-cols-3 items-end">
        <div><label className="rotulo" htmlFor="n1">Nome</label><input id="n1" className="campo" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={40} required /></div>
        <div><label className="rotulo" htmlFor="v1">Valor inicial ($)</label><input id="v1" className="campo" inputMode="numeric" value={valor} onChange={(e) => setValor(e.target.value ? fmt(lerNumero(e.target.value)) : '')} placeholder="0" /></div>
        <div><label className="rotulo" htmlFor="t1">Time</label><SelectTime id="t1" valor={timeId} onChange={setTimeId} /></div>
        <div className="sm:col-span-3"><label className="rotulo">Foto do jogador (opcional)</label><CampoFoto foto={foto} onChange={setFoto} onErro={setErroFoto} /></div>
        <button className="botao" disabled={ocupado || !nome.trim()}>Adicionar</button>
      </form>
      {erroFoto && <p role="alert" className="mb-3 text-sm text-perigo">{erroFoto}</p>}
      <Aviso msg={msg} />
      <ul className="grid gap-2">
        {lista.map((j) => (
          <li key={j.id} className="painel flex flex-wrap items-center gap-2 p-2">
            <div className="flex shrink-0 flex-col items-center gap-1">
              <Avatar jogador={j} tamanho={44} />
              <span className="flex gap-1">
                <label className="cursor-pointer text-[11px] text-placar underline decoration-dotted focus-within:outline focus-within:outline-2 focus-within:outline-placar">
                  {j.foto_url ? 'trocar' : 'foto'}
                  <input type="file" accept="image/*" className="sr-only" onChange={(e) => { const a = e.target.files?.[0]; e.target.value = ''; if (a) novaFoto(j, a); }} />
                </label>
                {j.foto_url && <button type="button" className="text-[11px] text-mudo underline decoration-dotted" onClick={() => rodar(() => store.trocarFoto(j.id, null), 'Foto removida.')}>tirar</button>}
              </span>
            </div>
            <input
              className="campo !w-auto flex-1 min-w-[140px]"
              defaultValue={j.nome}
              maxLength={40}
              aria-label={`Nome de ${j.nome}`}
              onBlur={(e) => { const v = e.target.value.trim(); if (v && v !== j.nome) rodar(() => store.editarJogador(j.id, { nome: v })); else e.target.value = j.nome; }}
            />
            <div className="w-44"><SelectTime valor={j.time_id} aria-label={`Time de ${j.nome}`} onChange={(v) => rodar(() => store.trocarTime(j.id, v))} /></div>
            <span className="valor-digital text-placar w-36 text-right">${fmt(j.valor)}</span>
            <button className="botao botao-perigo botao-mini" onClick={() => window.confirm(`Remover ${j.nome} do ranking? Não dá para desfazer.`) && rodar(() => store.removerJogador(j.id), `${j.nome} removido.`)}>Remover</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CampoOferta({ valor, onChange }) {
  return (
    <div className="mt-2">
      <label className="rotulo">Ajuste no valor ($) — opcional</label>
      <p className="mb-1 text-xs text-mudo">Se o jogador aceitar, o valor dele muda sozinho. Número positivo = ganha. Com − na frente = perde (ex.: -5.000.000).</p>
      <input className="campo" inputMode="text" placeholder="0" value={valor} onChange={(e) => onChange(formatarCampoSinal(e.target.value))} />
    </div>
  );
}

function PropostasAdmin({ jogadores, propostas }) {
  const lista = useMemo(() => ordenar(jogadores), [jogadores]);
  const por = Object.fromEntries(jogadores.map((j) => [j.id, j]));
  const [jid, setJid] = useState('');
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [ofA, setOfA] = useState('');
  const [ofB, setOfB] = useState('');
  const { msg, ocupado, rodar } = useAcao();
  const jogador = lista.find((j) => j.id === jid) ?? lista[0];
  if (!jogador) return <p className="text-mudo">Cadastre jogadores primeiro.</p>;

  const primeira = !jogador.time_id;
  const jaTem = propostas.some((p) => p.status === 'aberta' && p.jogador_id === jogador.id);
  const valida = primeira ? a && b && a !== b : a && a !== jogador.time_id;
  const abertas = propostas.filter((p) => p.status === 'aberta');

  function decidir(p, escolha) {
    const b = bonusDaEscolha(p, escolha);
    return rodar(() => store.resolverProposta(p.id, escolha), `Decisão registrada.${b > 0 ? ` O valor do jogador subiu $ ${fmt(b)}.` : b < 0 ? ` O valor do jogador caiu $ ${fmt(-b)}.` : ''}`);
  }

  async function criar(e) {
    e.preventDefault();
    // Na 1ª proposta cada time pode oferecer um valor; nas outras só o time que propõe (o "manter" não tem oferta).
    const ofertas = primeira ? { oferta_a: lerNumeroComSinal(ofA), oferta_b: lerNumeroComSinal(ofB) } : { oferta_b: lerNumeroComSinal(ofA) };
    const so_positivas = Object.fromEntries(Object.entries(ofertas).filter(([, v]) => v !== 0)); // (positivas ou negativas)
    const ok = await rodar(
      () => store.criarProposta({ jogador_id: jogador.id, ...montarOpcoes(jogador, a, b), ...so_positivas }),
      'Proposta criada! Todo mundo já vê.',
    );
    if (ok) { setA(''); setB(''); setOfA(''); setOfB(''); }
  }

  return (
    <div className="max-w-3xl">
      <form onSubmit={criar} className="painel p-4 mb-6">
        <h2 className="font-display text-xl uppercase tracking-wider mb-3">Nova proposta</h2>
        <label className="rotulo" htmlFor="pj">Jogador</label>
        <select id="pj" className="campo mb-3" value={jogador.id} onChange={(e) => { setJid(e.target.value); setA(''); setB(''); setOfA(''); setOfB(''); }}>
          {lista.map((j) => <option key={j.id} value={j.id}>{j.nome} — {j.time_id ? TIMES.find((t) => t.id === j.time_id)?.nome : 'sem time'}</option>)}
        </select>
        {primeira ? (
          <>
            <p className="mb-2 text-sm text-suave">Primeira proposta: o jogador escolhe entre <b>dois times</b> (não há opção de manter).</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><label className="rotulo">Opção A</label><SelectTime valor={a} onChange={setA} vazio="Escolha…" /><CampoOferta valor={ofA} onChange={setOfA} /></div>
              <div><label className="rotulo">Opção B</label><SelectTime valor={b} onChange={setB} vazio="Escolha…" /><CampoOferta valor={ofB} onChange={setOfB} /></div>
            </div>
          </>
        ) : (
          <>
            <p className="mb-2 text-sm text-suave">O jogador decide entre <b>manter</b> o time atual ou <b>trocar</b> por este:</p>
            <label className="rotulo">Time que está propondo</label>
            <SelectTime valor={a} onChange={setA} vazio="Escolha…" />
            <CampoOferta valor={ofA} onChange={setOfA} />
          </>
        )}
        {jaTem && <p className="mt-3 text-sm text-ouro">Atenção: {jogador.nome} já tem uma proposta em aberto.</p>}
        <button className="botao mt-4" disabled={!valida || ocupado}>Criar proposta</button>
        <Aviso msg={msg} />
      </form>

      <h2 className="rotulo">Aguardando decisão ({abertas.length})</h2>
      {abertas.length === 0 ? <p className="text-mudo">Nenhuma.</p> : (
        <div className="grid gap-4 md:grid-cols-2">
          {abertas.map((p) => (
            <CartaoProposta
              key={p.id}
              proposta={p}
              jogador={por[p.jogador_id]}
              acoes={
                <div className="flex flex-wrap justify-end gap-1.5">
                  <button className="botao botao-mini" disabled={ocupado} onClick={() => decidir(p, p.opcao_a)}>{p.primeira ? 'Escolheu A' : 'Manteve'}</button>
                  <button className="botao botao-mini" disabled={ocupado} onClick={() => decidir(p, p.opcao_b)}>{p.primeira ? 'Escolheu B' : 'Trocou'}</button>
                  <button className="botao botao-perigo botao-mini" disabled={ocupado} onClick={() => window.confirm('Cancelar esta proposta?') && rodar(() => store.removerProposta(p.id))}>Cancelar</button>
                </div>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

function EditorTime({ time, salva }) {
  const [texto, setTexto] = useState(salva ?? '');
  const { msg, ocupado, rodar } = useAcao();
  useEffect(() => setTexto(salva ?? ''), [salva]); // atualiza se mudar por outro lado
  const mudou = texto.trim() !== (salva ?? '').trim();
  return (
    <article className="painel p-3">
      <div className="mb-2 flex items-center gap-3">
        <Escudo timeId={time.id} tamanho={48} />
        <h3 className="font-display text-lg uppercase tracking-wider">{time.nome}</h3>
      </div>
      <label className="rotulo" htmlFor={`d-${time.id}`}>Descrição</label>
      <textarea
        id={`d-${time.id}`}
        className="campo min-h-24"
        value={texto}
        maxLength={400}
        placeholder={time.descricao}
        onChange={(e) => setTexto(e.target.value)}
      />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-mudo">{texto.length}/400 — vazio volta ao texto padrão</span>
        <button className="botao botao-mini" disabled={!mudou || ocupado} onClick={() => rodar(() => store.salvarDescricao(time.id, texto), 'Descrição salva!')}>
          {ocupado ? 'Salvando…' : 'Salvar'}
        </button>
      </div>
      <Aviso msg={msg} />
    </article>
  );
}

function TimesAdmin({ descricoes }) {
  return (
    <div>
      <p className="mb-4 max-w-2xl text-sm text-suave">O texto que você salvar aparece na aba Times para todo mundo, na hora.</p>
      <div className="grid gap-4 md:grid-cols-2">
        {TIMES.map((t) => <EditorTime key={t.id} time={t} salva={descricoes[t.id]} />)}
      </div>
    </div>
  );
}

const ABAS = [['valores', 'Valores'], ['jogadores', 'Jogadores'], ['propostas', 'Propostas'], ['times', 'Times']];

export default function Admin({ jogadores, propostas, descricoes }) {
  const [aba, setAba] = useState('valores');
  return (
    <div>
      <h1 className="titulo-caixa mb-4">Painel do editor</h1>
      <div className="mb-5 flex gap-2" role="tablist">
        {ABAS.map(([k, nome]) => (
          <button key={k} role="tab" aria-selected={aba === k} onClick={() => setAba(k)} className={`botao botao-mini ${aba === k ? '' : 'botao-sec'}`}>{nome}</button>
        ))}
      </div>
      {aba === 'valores' && <Valores jogadores={jogadores} />}
      {aba === 'jogadores' && <Jogadores jogadores={jogadores} />}
      {aba === 'times' && <TimesAdmin descricoes={descricoes} />}
      {aba === 'propostas' && <PropostasAdmin jogadores={jogadores} propostas={propostas} />}
    </div>
  );
}
