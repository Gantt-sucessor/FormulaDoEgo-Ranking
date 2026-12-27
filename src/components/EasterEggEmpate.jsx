import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const VIDEO = '/easter-egg-empate.mp4'; // se trocar o vídeo, mude o nome do arquivo
const CHAVE = 'fde-empates-vistos';
const VALENDO_DESDE = Date.parse('2026-12-27T02:46:01Z'); // empates que já existiam antes disso não contam

/** Empate no 1º lugar (valor + quem divide o topo), ou lista vazia. Valor 0 não conta. */
function empates(jogadores) {
  const topo = Math.max(0, ...jogadores.map((j) => j.valor));
  const ids = jogadores.filter((j) => j.valor === topo).map((j) => j.id);
  return topo > 0 && ids.length > 1 ? [`${topo}:${ids.sort().join(',')}`] : [];
}

/** Alguém do topo mudou de valor (ou foi cadastrado) depois da estreia do easter egg? */
function empateRecente(jogadores, historico) {
  const topo = Math.max(0, ...jogadores.map((j) => j.valor));
  return jogadores
    .filter((j) => j.valor === topo)
    .some((j) => [j.criado_em, historico.find((h) => h.jogador_id === j.id)?.criado_em].some((d) => Date.parse(d) > VALENDO_DESDE));
}

const lerVistos = () => {
  try {
    return JSON.parse(localStorage.getItem(CHAVE)) || [];
  } catch {
    return [];
  }
};

/** Toca o vídeo em tela cheia quando surge um empate no top 1. Cada aparelho vê cada empate uma vez. */
export default function EasterEggEmpate({ jogadores, historico, carregando }) {
  const [aberto, setAberto] = useState(false);
  const [mudo, setMudo] = useState(false);
  const video = useRef(null);
  const vistos = useRef(null);

  useEffect(() => {
    if (carregando || jogadores.length === 0) return;
    const abrindo = vistos.current === null;
    vistos.current ??= lerVistos();
    const atuais = empates(jogadores);
    // Ao abrir o site, um empate antigo não conta; com o site aberto, todo empate que surgir conta.
    const novo = atuais.some((e) => !vistos.current.includes(e)) && (!abrindo || empateRecente(jogadores, historico));
    // Guarda só os empates que existem agora: se desfizer e voltar, o vídeo toca de novo.
    vistos.current = atuais;
    try {
      localStorage.setItem(CHAVE, JSON.stringify(atuais));
    } catch {
      /* navegador sem armazenamento: vale só enquanto a aba estiver aberta */
    }
    if (novo) setAberto(true);
  }, [jogadores, carregando]); // eslint-disable-line react-hooks/exhaustive-deps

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
