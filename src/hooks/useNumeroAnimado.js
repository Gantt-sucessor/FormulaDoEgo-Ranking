import { useEffect, useRef, useState } from 'react';

/**
 * Devolve um número que "corre" até o alvo (contagem animada).
 * Começa em 0, então na primeira carga o valor sobe até o real.
 * Se o alvo mudar no meio da animação, continua de onde estava.
 */
export function useNumeroAnimado(alvo, duracao = 1500) {
  const [valor, setValor] = useState(0);
  const atual = useRef(0);

  useEffect(() => {
    const de = atual.current;
    if (de === alvo) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      atual.current = alvo;
      setValor(alvo);
      return;
    }
    const t0 = performance.now();
    let raf;
    const passo = (t) => {
      const p = Math.min(1, (t - t0) / duracao);
      const suave = 1 - Math.pow(1 - p, 3); // desacelera no fim
      const x = p === 1 ? alvo : Math.round(de + (alvo - de) * suave);
      atual.current = x;
      setValor(x);
      if (p < 1) raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [alvo, duracao]);

  return valor;
}
