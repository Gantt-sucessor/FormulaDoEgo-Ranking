import { useMemo } from 'react';
import { classificacaoTimes } from '../lib/regras.js';
import { fmt } from '../lib/formato.js';
import { useNumeroAnimado } from '../hooks/useNumeroAnimado.js';
import Escudo from './Escudo.jsx';
import { descricaoDoTime } from '../data/times.js';

function Cartao({ item, pos, descricao }) {
  const { time, membros, total } = item;
  const total_anim = useNumeroAnimado(total);
  return (
    <article className="painel entra p-4 relative overflow-hidden" style={{ borderTop: `3px solid ${time.cor}` }}>
      <div className="flex items-center gap-4">
        <Escudo timeId={time.id} tamanho={84} />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-2xl text-mudo">#{pos + 1}</span>
            <h2 className="font-display text-xl sm:text-2xl uppercase tracking-wider truncate">{time.nome}</h2>
          </div>
          <p className="text-sm italic text-suave">{time.lema}</p>
          <p className="valor-digital text-xl text-placar mt-1">
            <span className="opacity-70 mr-1">$</span>
            {fmt(total_anim)}
          </p>
        </div>
      </div>
      <p className="mt-3 text-sm rounded border border-linha-forte bg-painel-2 px-3 py-2" style={{ borderLeft: `3px solid ${time.cor}` }}>
        <span className="font-bold text-ouro">★ </span>
        <span className="whitespace-pre-line">{descricao}</span>
      </p>
      <div className="mt-3">
        <p className="rotulo">Elenco ({membros.length})</p>
        {membros.length === 0 ? (
          <p className="text-sm text-mudo">Nenhum jogador ainda.</p>
        ) : (
          <ul className="flex flex-wrap gap-1.5">
            {membros.map((m) => (
              <li key={m.id} className="flex items-center gap-1.5 rounded border border-linha-forte bg-painel-2 py-0.5 pl-0.5 pr-2 text-sm">
                {m.foto_url && <img src={m.foto_url} alt="" loading="lazy" className="h-5 w-5 rounded-full object-cover" />}
                {!m.foto_url && <span className="w-1.5" />}
                {m.nome}
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}

export default function Times({ jogadores, descricoes }) {
  const classificacao = useMemo(() => classificacaoTimes(jogadores), [jogadores]);
  return (
    <div>
      <h1 className="titulo-caixa mb-4">Times</h1>
      <p className="mb-4 text-sm text-suave">A força de cada time é a soma do valor dos jogadores dele.</p>
      <div className="grid gap-4 md:grid-cols-2">
        {classificacao.map((c, i) => (
          <Cartao key={c.time.id} item={c} pos={i} descricao={descricaoDoTime(c.time, descricoes)} />
        ))}
      </div>
    </div>
  );
}
