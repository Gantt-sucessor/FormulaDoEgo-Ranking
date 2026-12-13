import { TIMES_POR_ID } from '../data/times.js';
import { fmt, hora } from '../lib/formato.js';
import Escudo from './Escudo.jsx';

export function Opcao({ timeId, rotulo, marcada, tamanho = 56, destaque, perda }) {
  const time = TIMES_POR_ID[timeId];
  return (
    <div
      className={`flex flex-1 flex-col items-center gap-1 rounded border p-3 text-center ${
        marcada ? 'border-ok bg-[#10261d]' : 'border-linha-forte bg-painel-2'
      } ${marcada === false ? 'opacity-50' : ''}`}
    >
      <span className="text-[11px] font-bold uppercase tracking-widest text-mudo">{rotulo}</span>
      <Escudo timeId={timeId} tamanho={tamanho} />
      <span className="font-display uppercase tracking-wide text-sm leading-tight">{time?.nome ?? '—'}</span>
      {destaque && (
        <span className={`rounded px-1.5 py-0.5 text-xs font-bold ${perda ? 'bg-perigo/15 text-perigo' : 'bg-ouro/15 text-ouro'}`}>{destaque}</span>
      )}
      {marcada && <span className="text-xs font-bold text-ok">✔ ESCOLHIDO</span>}
    </div>
  );
}

const oferta = (v) => (v > 0 ? `Oferece $ ${fmt(v)}` : v < 0 ? `Perde $ ${fmt(-v)}` : null);

export function CartaoProposta({ proposta, jogador, acoes }) {
  const resolvida = proposta.status === 'resolvida';
  const rotA = proposta.primeira ? 'Opção A' : 'Manter';
  const rotB = proposta.primeira ? 'Opção B' : 'Trocar';
  return (
    <article className="painel entra p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="font-display text-lg uppercase tracking-wider">{jogador?.nome ?? 'Jogador removido'}</h3>
        <span className={`text-xs font-bold uppercase tracking-widest ${resolvida ? 'text-ok' : 'text-ouro'}`}>
          {resolvida ? 'Decidida' : 'Aguardando decisão'}
        </span>
      </div>
      <div className="flex gap-3">
        <Opcao timeId={proposta.opcao_a} rotulo={rotA} destaque={oferta(proposta.oferta_a)} perda={proposta.oferta_a < 0} marcada={resolvida ? proposta.escolha === proposta.opcao_a : undefined} />
        <div className="self-center font-display text-mudo">VS</div>
        <Opcao timeId={proposta.opcao_b} rotulo={rotB} destaque={oferta(proposta.oferta_b)} perda={proposta.oferta_b < 0} marcada={resolvida ? proposta.escolha === proposta.opcao_b : undefined} />
      </div>
      {proposta.primeira && !resolvida && <p className="mt-2 text-xs text-mudo">Primeira proposta: é preciso escolher um dos dois times.</p>}
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-xs text-mudo">{hora(proposta.criado_em)}</span>
        {acoes}
      </div>
    </article>
  );
}

export default function Propostas({ propostas, jogadores }) {
  const por = Object.fromEntries(jogadores.map((j) => [j.id, j]));
  const abertas = propostas.filter((p) => p.status === 'aberta');
  const decididas = propostas.filter((p) => p.status === 'resolvida').slice(0, 20);
  return (
    <div>
      <h1 className="titulo-caixa mb-4">Propostas</h1>
      <p className="mb-4 text-sm text-suave">
        Cada proposta tem sempre duas opções. Na primeira, o jogador escolhe entre dois times. Nas seguintes, ele decide entre
        manter o time atual ou trocar pelo time que fez a proposta. Quando um time oferece um valor e o jogador aceita, o valor dele no ranking sobe essa quantia. Uma proposta também pode custar valor: nesse caso aparece "Perde $" em vermelho.
      </p>
      <h2 className="rotulo">Em aberto ({abertas.length})</h2>
      {abertas.length === 0 ? (
        <p className="mb-6 text-mudo">Nenhuma proposta em aberto.</p>
      ) : (
        <div className="mb-6 grid gap-4 md:grid-cols-2">
          {abertas.map((p) => <CartaoProposta key={p.id} proposta={p} jogador={por[p.jogador_id]} />)}
        </div>
      )}
      <h2 className="rotulo">Decididas recentemente</h2>
      {decididas.length === 0 ? (
        <p className="text-mudo">Nada decidido ainda.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {decididas.map((p) => <CartaoProposta key={p.id} proposta={p} jogador={por[p.jogador_id]} />)}
        </div>
      )}
    </div>
  );
}
