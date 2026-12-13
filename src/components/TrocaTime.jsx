import Escudo from './Escudo.jsx';

/** [time anterior] ➜ [time novo], com a setinha verde apontando para o lado. */
export default function TrocaTime({ de, para, tamanho = 24 }) {
  return (
    <span className="inline-flex items-center gap-1" aria-label="Troca de time">
      <Escudo timeId={de} tamanho={tamanho} />
      <svg viewBox="0 0 24 24" width={tamanho * 0.8} height={tamanho * 0.8} className="shrink-0 text-ok" aria-hidden="true">
        <path d="M3 12h15m-5-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Escudo timeId={para} tamanho={tamanho} />
    </span>
  );
}
