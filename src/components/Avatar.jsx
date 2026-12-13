import { TIMES_POR_ID } from '../data/times.js';
import Escudo from './Escudo.jsx';

/** Foto do jogador com o escudo do time no cantinho. Sem foto: só o escudo (como era antes). */
export default function Avatar({ jogador, tamanho = 46 }) {
  if (!jogador.foto_url) return <Escudo timeId={jogador.time_id} tamanho={tamanho} />;
  const time = TIMES_POR_ID[jogador.time_id];
  return (
    <span className="relative shrink-0" style={{ width: tamanho, height: tamanho }}>
      <img
        src={jogador.foto_url}
        alt={jogador.nome}
        loading="lazy"
        draggable={false}
        className="h-full w-full rounded-full border-2 object-cover"
        style={{ borderColor: time?.cor ?? '#3a4666' }}
      />
      {time && <Escudo timeId={time.id} tamanho={Math.round(tamanho * 0.52)} className="absolute -bottom-1 -right-1.5" />}
    </span>
  );
}
