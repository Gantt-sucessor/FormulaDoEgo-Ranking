import { TIMES_POR_ID } from '../data/times.js';

/** Escudo do time. Sem time: um contorno tracejado (como o ícone do jogador no mangá). */
export default function Escudo({ timeId, tamanho = 40, className = '' }) {
  const time = TIMES_POR_ID[timeId];
  const estilo = { width: tamanho, height: tamanho };
  if (!time) {
    return (
      <svg viewBox="0 0 32 32" style={estilo} className={`shrink-0 ${className}`} aria-label="Sem time" role="img">
        <path d="M16 3l11 8-4 15H9L5 11z" fill="none" stroke="#4a5675" strokeWidth="2" strokeDasharray="3 3" />
      </svg>
    );
  }
  if (!time.escudo) {
    const sigla = time.nome.split(/\s+/).map((p) => p[0]).join('').slice(0, 3).toUpperCase();
    return (
      <span
        role="img"
        aria-label={time.nome}
        title={time.nome}
        style={{ ...estilo, borderColor: time.cor, color: time.cor, fontSize: tamanho * 0.36 }}
        className={`inline-flex shrink-0 items-center justify-center rounded-full border-2 bg-[#0a0e17] font-display tracking-wide ${className}`}
      >
        {sigla}
      </span>
    );
  }
  return (
    <img
      src={time.escudo}
      alt={time.nome}
      title={time.nome}
      style={estilo}
      className={`shrink-0 object-contain drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)] ${className}`}
      draggable={false}
    />
  );
}
