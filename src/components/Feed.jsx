import { fmt, hora, sinal } from '../lib/formato.js';

/** Últimas mudanças de valor (aparece ao lado do ranking no computador, embaixo no celular). */
export default function Feed({ historico, jogadores }) {
  const por = Object.fromEntries(jogadores.map((j) => [j.id, j]));
  const itens = historico.filter((h) => por[h.jogador_id]).slice(0, 12);
  return (
    <aside className="painel p-4">
      <h2 className="titulo-caixa mb-3">Últimas atualizações</h2>
      {itens.length === 0 ? (
        <p className="text-sm text-mudo">Nenhuma mudança de valor ainda.</p>
      ) : (
        <ul className="divide-y divide-linha">
          {itens.map((h) => {
            const d = h.valor_novo - h.valor_anterior;
            return (
              <li key={h.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-bold">{por[h.jogador_id].nome}</p>
                  <p className="text-xs text-mudo">{hora(h.criado_em)}</p>
                </div>
                <span className={`valor-digital shrink-0 font-bold ${d > 0 ? 'text-ok' : 'text-perigo'}`}>
                  {d > 0 ? '▲' : '▼'} {sinal(d)}${fmt(Math.abs(d))}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
