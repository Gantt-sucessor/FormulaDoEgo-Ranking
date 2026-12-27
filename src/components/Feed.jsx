import { useMemo, useState } from 'react';
import { fmt, hora, sinal } from '../lib/formato.js';
import { store } from '../lib/store.js';
import TrocaTime from './TrocaTime.jsx';

/**
 * Últimas mudanças (valor, troca de time e recados). Fica ao lado do ranking no computador, embaixo no celular.
 * O editor pode publicar um recado, editar o texto e apagar itens (no Supabase, o banco também exige isso).
 */
export default function Feed({ historico, transferencias = [], avisos = [], jogadores, podeEditar }) {
  const [recado, setRecado] = useState('');
  const [editando, setEditando] = useState(null); // { chave, texto }
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const por = Object.fromEntries(jogadores.map((j) => [j.id, j]));
  const itens = useMemo(
    () =>
      [
        ...historico.map((h) => ({ tipo: 'valor', chave: `v${h.id}`, ...h })),
        ...transferencias.map((t) => ({ tipo: 'time', chave: `t${t.id}`, ...t })),
        ...avisos.map((a) => ({ tipo: 'aviso', chave: `a${a.id}`, ...a })),
      ]
        .filter((i) => i.tipo === 'aviso' || por[i.jogador_id])
        .sort((a, b) => b.criado_em.localeCompare(a.criado_em))
        .slice(0, 12),
    [historico, transferencias, avisos, jogadores], // eslint-disable-line react-hooks/exhaustive-deps
  );

  async function rodar(acao) {
    setErro('');
    setOcupado(true);
    try {
      await acao();
      return true;
    } catch (e) {
      setErro(e.message);
      return false;
    } finally {
      setOcupado(false);
    }
  }

  async function publicar(e) {
    e.preventDefault();
    if (recado.trim() && (await rodar(() => store.publicarAviso(recado)))) setRecado('');
  }

  async function salvar(e, item) {
    e.preventDefault();
    if (item.tipo === 'aviso' && !editando.texto.trim()) return setErro('O recado não pode ficar vazio. Para tirar, use Apagar.');
    if (await rodar(() => store.editarItem(item.tipo, item.id, editando.texto))) setEditando(null);
  }

  return (
    <aside className="painel p-4">
      <h2 className="titulo-caixa mb-3">Últimas atualizações</h2>
      {podeEditar && (
        <form onSubmit={publicar} className="mb-3 flex gap-2">
          <input className="campo min-w-0 flex-1" aria-label="Novo recado" placeholder="Escrever um recado…" maxLength={200} value={recado} onChange={(e) => setRecado(e.target.value)} />
          <button className="botao botao-mini" disabled={ocupado || !recado.trim()}>Publicar</button>
        </form>
      )}
      {erro && <p role="alert" className="mb-2 text-sm text-perigo">{erro}</p>}
      {itens.length === 0 ? (
        <p className="text-sm text-mudo">Nenhuma mudança ainda.</p>
      ) : (
        <ul className="divide-y divide-linha">
          {itens.map((i) => {
            const d = i.tipo === 'valor' ? i.valor_novo - i.valor_anterior : 0;
            const texto = i.tipo === 'aviso' ? i.texto : i.motivo;
            return (
              <li key={i.chave} className="py-2 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    {i.tipo === 'aviso' ? <p className="break-words font-bold">{i.texto}</p> : <p className="truncate font-bold">{por[i.jogador_id].nome}</p>}
                    <p className="text-xs text-mudo">{hora(i.criado_em)}</p>
                    {i.tipo !== 'aviso' && i.motivo && <p className="break-words text-xs italic text-suave">{i.motivo}</p>}
                  </div>
                  {i.tipo === 'valor' && (
                    <span className={`valor-digital shrink-0 font-bold ${d > 0 ? 'text-ok' : 'text-perigo'}`}>
                      {d > 0 ? '▲' : '▼'} {sinal(d)}${fmt(Math.abs(d))}
                    </span>
                  )}
                  {i.tipo === 'time' && <TrocaTime de={i.time_anterior} para={i.time_novo} tamanho={26} />}
                </div>
                {podeEditar &&
                  (editando?.chave === i.chave ? (
                    <form onSubmit={(e) => salvar(e, i)} className="mt-2 flex flex-wrap gap-2">
                      <input className="campo w-full" aria-label="Texto da notificação" maxLength={i.tipo === 'aviso' ? 200 : 60} value={editando.texto} onChange={(e) => setEditando({ ...editando, texto: e.target.value })} autoFocus />
                      <button className="botao botao-mini" disabled={ocupado}>Salvar</button>
                      <button type="button" className="botao botao-sec botao-mini" onClick={() => setEditando(null)}>Cancelar</button>
                    </form>
                  ) : (
                    <div className="mt-1 flex justify-end gap-2">
                      <button className="botao botao-sec botao-mini" onClick={() => setEditando({ chave: i.chave, texto: texto ?? '' })}>Editar</button>
                      <button className="botao botao-perigo botao-mini" disabled={ocupado} onClick={() => window.confirm('Apagar esta notificação para todo mundo?') && rodar(() => store.apagarItem(i.tipo, i.id))}>Apagar</button>
                    </div>
                  ))}
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
