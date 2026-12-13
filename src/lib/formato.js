const num = new Intl.NumberFormat('pt-BR');

/** 100000000 -> "100.000.000" */
export const fmt = (n) => num.format(Math.round(Number(n) || 0));

/** "1.500.000" -> 1500000 (só dígitos) */
export const lerNumero = (texto) => {
  const d = String(texto ?? '').replace(/\D/g, '');
  return d ? Math.min(Number(d), 999_999_999_999_999) : 0;
};

/** "-5.000" -> -5000 (aceita o sinal de menos no começo). */
export const lerNumeroComSinal = (texto) => {
  const n = lerNumero(texto);
  return /^\s*[-−–]/.test(String(texto ?? '')) ? -n : n;
};

/** Texto digitado -> texto formatado, mantendo o "-" (ex.: "-5000" -> "-5.000"; "-" continua "-"). */
export const formatarCampoSinal = (texto) => {
  const t = String(texto ?? '');
  if (/^\s*[-−–]\s*$/.test(t)) return '-';
  if (!/\d/.test(t)) return '';
  const n = lerNumeroComSinal(t);
  return (n < 0 ? '-' : '') + fmt(Math.abs(n));
};

export const sinal = (n) => (n > 0 ? '+' : n < 0 ? '−' : '');

/** variação em %, ex.: 100 -> 150 = 50 */
export const pct = (de, para) => {
  if (!de) return para ? 100 : 0;
  return ((para - de) / de) * 100;
};

export const fmtPct = (p) => `${sinal(p)}${Math.abs(p).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;

export const hora = (iso) =>
  new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
