import { useMemo } from 'react';
import { fmt, hora, sinal } from '../lib/formato.js';
import TrocaTime from './TrocaTime.jsx';

/** Últimas mudanças (valor e troca de time). Fica ao lado do ranking no computador, embaixo no celular. */
export default function Feed({ historico, transferencias = [], jogadores }) {
  const por = Object.fromEntries(jogadores.map((j) => [j.id, j]));
  const itens = useMemo(
    () =>
      [
        ...historico.map((h) => ({ tipo: 'valor', chave: `v${h.id}`, ...h })),
        ...transferencias.map((t) => ({ tipo: 'time', chave: `t${t.id}`, ...t })),
      ]
        .filter((i) => por[i.jogador_id])
        .sort((a, b) => b.criado_em.localeCompare(a.criado_em))
        .slice(0, 12),
    [historico, transferencias, jogadores], // eslint-disable-line react-hooks/exhaustive-deps
  );
  return (
    <aside className="painel p-4">
      <h2 className="titulo-caixa mb-3">Últimas atualizações</h2>
      {itens.length === 0 ? (
        <p className="text-sm text-mudo">Nenhuma mudança ainda.</p>
      ) : (
        <ul className="divide-y divide-linha">
          {itens.map((i) => {
            const d = i.tipo === 'valor' ? i.valor_novo - i.valor_anterior : 0;
            return (
              <li key={i.chave} className="flex items-center justify-between gap-2 py-2 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-bold">{por[i.jogador_id].nome}</p>
                  <p className="text-xs text-mudo">{hora(i.criado_em)}</p>
                  {i.motivo && <p className="truncate text-xs italic text-suave">{i.motivo}</p>}
                </div>
                {i.tipo === 'valor' ? (
                  <span className={`valor-digital shrink-0 font-bold ${d > 0 ? 'text-ok' : 'text-perigo'}`}>
                    {d > 0 ? '▲' : '▼'} {sinal(d)}${fmt(Math.abs(d))}
                  </span>
                ) : (
                  <TrocaTime de={i.time_anterior} para={i.time_novo} tamanho={26} />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
