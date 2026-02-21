// src/lib/format.ts

/**
 * Currency formatting helper.
 * Uses Intl.NumberFormat when possible; falls back gracefully.
 */
export function money(amount: number, currency: string) {
  const n = Number(amount);
  const safe = Number.isFinite(n) ? n : 0;

  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      currencyDisplay: "symbol",
      maximumFractionDigits: 2,
    }).format(safe);
  } catch {
    return `${currency} ${safe.toFixed(2)}`;
  }
}

/**
 * Date formatting helper (UI-friendly).
 */
export function fmtDate(d: Date) {
  const date = d instanceof Date ? d : new Date(d);
  if (isNaN(date.getTime())) return "—";

  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

/**
 * Lightweight number formatter (e.g. KPI deltas, counts).
 */
export function fmtNumber(n: number) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0";
  return new Intl.NumberFormat(undefined).format(v);
}

/**
 * For "compact" numbers like 73.6k
 */
export function fmtCompact(n: number) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0";

  try {
    return new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(v);
  } catch {
    // basic fallback
    if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
    if (v >= 1_000) return `${(v / 1_000).toFixed(1)}k`;
    return String(v);
  }
}