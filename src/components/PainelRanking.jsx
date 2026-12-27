import { useEffect, useMemo, useRef, useState } from 'react';
import { useNumeroAnimado } from '../hooks/useNumeroAnimado.js';
import { ordenar, posicoes } from '../lib/regras.js';
import { fmt, hora, sinal } from '../lib/formato.js';
import { TIMES_POR_ID } from '../data/times.js';
import Avatar from './Avatar.jsx';
import TrocaTime from './TrocaTime.jsx';

const ALTURA = 64; // altura de cada linha (px) — as linhas são posicionadas por aqui para poder deslizar
const MEDALHA = ['text-ouro', 'text-[#cfd6e4]', 'text-[#d99a66]'];

function Linha({ jogador, linha, posicao, mud }) {
  const valor = useNumeroAnimado(jogador.valor);
  const contando = valor !== jogador.valor;
  // Cor enquanto está contando: verde se sobe, vermelho se desce.
  const dir = mud?.dv > 0 ? 'sobe' : mud?.dv < 0 ? 'desce' : '';
  const time = TIMES_POR_ID[jogador.time_id];

  return (
    <div className="linha-rank" style={{ height: ALTURA, transform: `translateY(${linha * ALTURA}px)` }}>
      <div className="w-9 sm:w-11 shrink-0 text-right relative">
        <span className={`font-display text-[30px] sm:text-4xl leading-none ${MEDALHA[posicao - 1] ?? 'text-texto'}`}>{posicao}</span>
        {mud?.dp !== 0 && mud?.dp !== undefined && (
          <span
            className={`absolute -right-0.5 -bottom-3 text-[10px] font-bold leading-none ${mud.dp > 0 ? 'text-ok' : 'text-perigo'}`}
            aria-label={mud.dp > 0 ? `subiu ${mud.dp} posições` : `desceu ${-mud.dp} posições`}
          >
            {mud.dp > 0 ? '▲' : '▼'}
            {Math.abs(mud.dp)}
          </span>
        )}
      </div>
      <Avatar jogador={jogador} tamanho={46} />
      <div className={`placa ${contando || mud ? dir : ''}`} title={time?.nome}>
        <span className="flex min-w-0 items-center gap-2">
          <span className="font-display uppercase tracking-wider text-[15px] sm:text-lg leading-tight truncate">{jogador.nome}</span>
          {mud?.trocou && (
            <span key={mud.t} className="delta-flutuante flex shrink-0 items-center rounded border border-ok bg-[#0a1a14] px-1.5 py-0.5 shadow-[0_0_12px_rgb(95_211_154/0.4)]">
              <TrocaTime de={mud.de} para={mud.para} tamanho={20} />
            </span>
          )}
        </span>
        <span
          className={`valor-digital text-[17px] sm:text-[21px] leading-tight ${
            dir === 'sobe' ? 'text-ok' : dir === 'desce' ? 'text-perigo' : 'text-placar'
          }`}
        >
          <span className="opacity-70 mr-1">$</span>
          {fmt(valor)}
        </span>
      </div>
      {mud?.dv ? (
        <span
          key={mud.t}
          className={`delta-flutuante pointer-events-none absolute right-2 -top-1 z-10 flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[11px] font-bold text-black ${mud.dv > 0 ? 'bg-ok' : 'bg-perigo'}`}
        >
          <span aria-hidden="true">{mud.dv > 0 ? '▲' : '▼'}</span>
          {sinal(mud.dv)}${fmt(Math.abs(mud.dv))}
          {mud.motivo && <span className="max-w-[180px] truncate font-semibold opacity-80">· {mud.motivo}</span>}
        </span>
      ) : null}
    </div>
  );
}

export default function PainelRanking({ jogadores, historico, aoVivo, carregando }) {
  const historicoRef = useRef(historico);
  historicoRef.current = historico;
  const lista = useMemo(() => ordenar(jogadores), [jogadores]);
  const colocacao = useMemo(() => posicoes(lista), [lista]);
  const [mudancas, setMudancas] = useState({});
  const anterior = useRef(null);

  // Compara com a lista anterior para saber quem subiu/desceu e quanto o valor mudou.
  useEffect(() => {
    const atual = Object.fromEntries(lista.map((j, i) => [j.id, { pos: colocacao[i], valor: j.valor, time: j.time_id ?? null }]));
    if (anterior.current) {
      const novas = {};
      for (const j of lista) {
        const antes = anterior.current[j.id];
        if (!antes) continue;
        const dv = j.valor - antes.valor;
        const dp = antes.pos - atual[j.id].pos;
        const trocou = antes.time !== (j.time_id ?? null);
        if (dv !== 0 || dp !== 0 || trocou) {
          const motivo = dv !== 0 ? historicoRef.current.find((h) => h.jogador_id === j.id && h.valor_novo === j.valor)?.motivo : null;
          novas[j.id] = { dv, dp, motivo, t: Date.now(), ...(trocou ? { de: antes.time, para: j.time_id ?? null, trocou } : {}) };
        }
      }
      if (Object.keys(novas).length) {
        setMudancas((m) => ({ ...m, ...novas }));
        setTimeout(() => {
          setMudancas((m) => {
            const c = { ...m };
            for (const id in novas) if (c[id] === novas[id]) delete c[id];
            return c;
          });
        }, 9000);
      }
    }
    anterior.current = atual;
  }, [lista, colocacao]);

  const ultima = historico[0];

  return (
    <section className="quadro" aria-label="Ranking geral">
      <div className="quadro-pino" />
      <header className="relative flex items-center justify-between px-1 pb-4">
        <h1 className="font-display text-2xl sm:text-3xl uppercase tracking-[0.12em] leading-none">Ranking Geral</h1>
        <span className="flex items-center gap-1.5 text-xs font-bold tracking-widest uppercase text-suave">
          <span className={`h-2.5 w-2.5 rounded-full ${aoVivo ? 'bg-ok pulso-vivo' : 'bg-mudo'}`} />
          {aoVivo ? 'Ao vivo' : 'Offline'}
        </span>
      </header>

      {carregando ? (
        <p className="py-16 text-center text-mudo">Carregando…</p>
      ) : lista.length === 0 ? (
        <p className="py-16 text-center text-mudo">Ainda não há jogadores no ranking.</p>
      ) : (
        <div className="relative" style={{ height: lista.length * ALTURA }}>
          {lista.map((j, i) => (
            <Linha key={j.id} jogador={j} linha={i} posicao={colocacao[i]} mud={mudancas[j.id]} />
          ))}
        </div>
      )}

      <footer className="relative mt-3 px-1 text-[12px] text-mudo">
        {ultima ? `Última atualização: ${hora(ultima.criado_em)}` : 'Valores em dólar ($)'}
      </footer>
    </section>
  );
}
