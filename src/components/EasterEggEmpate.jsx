import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const VIDEO = '/easter-egg-empate.mp4'; // se trocar o vídeo, mude o nome do arquivo
const CHAVE = 'fde-empates-vistos';

/** Um texto para cada empate atual (valor + quem está empatado). Valor 0 não conta. */
function empates(jogadores) {
  const porValor = {};
  for (const j of jogadores) if (j.valor > 0) (porValor[j.valor] ??= []).push(j.id);
  return Object.entries(porValor)
    .filter(([, ids]) => ids.length > 1)
    .map(([valor, ids]) => `${valor}:${ids.sort().join(',')}`);
}

const lerVistos = () => {
  try {
    return JSON.parse(localStorage.getItem(CHAVE)) || [];
  } catch {
    return [];
  }
};

/** Toca o vídeo em tela cheia quando surge um empate. Cada aparelho vê cada empate uma vez. */
export default function EasterEggEmpate({ jogadores, carregando }) {
  const [aberto, setAberto] = useState(false);
  const [mudo, setMudo] = useState(false);
  const video = useRef(null);
  const vistos = useRef(null);

  useEffect(() => {
    if (carregando || jogadores.length === 0) return;
    vistos.current ??= lerVistos();
    const atuais = empates(jogadores);
    const novo = atuais.some((e) => !vistos.current.includes(e));
    // Guarda só os empates que existem agora: se desfizer e voltar, o vídeo toca de novo.
    vistos.current = atuais;
    try {
      localStorage.setItem(CHAVE, JSON.stringify(atuais));
    } catch {
      /* navegador sem armazenamento: vale só enquanto a aba estiver aberta */
    }
    if (novo) setAberto(true);
  }, [jogadores, carregando]);

  useEffect(() => {
    if (!aberto) return;
    setMudo(false);
    const v = video.current;
    // O navegador pode bloquear som sem o usuário ter tocado na página: aí toca mudo e oferece o botão.
    v.play().catch(() => {
      v.muted = true;
      setMudo(true);
      v.play().catch(() => {});
    });
    const tecla = (e) => e.key === 'Escape' && setAberto(false);
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [aberto]);

  if (!aberto) return null;

  function ligarSom() {
    const v = video.current;
    v.muted = false;
    v.currentTime = 0; // recomeça para pegar o fade in do som
    v.play().catch(() => {});
    setMudo(false);
  }

  return createPortal(
    <div className="surge-devagar fixed inset-0 z-[60] flex flex-col items-center justify-center gap-4 bg-black/95 p-3" role="dialog" aria-modal="true" aria-label="Empate no ranking">
      <video ref={video} src={VIDEO} playsInline preload="auto" className="max-h-[75vh] w-full max-w-4xl" onEnded={() => setAberto(false)} onError={() => setAberto(false)} />
      <div className="flex gap-2">
        {mudo && <button className="botao" onClick={ligarSom}>Ligar o som</button>}
        <button className="botao botao-sec" onClick={() => setAberto(false)}>Fechar</button>
      </div>
    </div>,
    document.body,
  );
}
