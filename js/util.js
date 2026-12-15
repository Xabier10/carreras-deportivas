/** Pure helpers: time parsing, position normalisation, dates, HTML escape. */

export const ESTADOS = ['DNF', 'DQ', 'DSQ', 'DNS'];

const RE_H = /^(\d{1,2})h(\d{2})(?:min|m)?(?:\+\d+)?\.?$/;
const RE_HMS = /^(\d{1,2}):(\d{2}):(\d{2})$/;
const RE_MS = /^(\d{1,3}):(\d{2})$/;
const RE_QUOTE = /^(\d{1,2})['\u2019](\d{2})["\u201d]?$/;

/**
 * Parse one time token.
 * Returns { segundos, estado } or null when the token is not a time.
 * DNF/DQ/DSQ/DNS → segundos null and estado set.
 * `1:09:30` is hours:minutes:seconds. `72:36` is minutes:seconds.
 */
export function parseTiempo(tok) {
  if (tok == null) return null;
  const raw = String(tok).trim();
  if (!raw) return null;
  const up = raw.toUpperCase();
  if (ESTADOS.includes(up)) return { segundos: null, estado: up };
  let m = RE_H.exec(raw);
  if (m) return { segundos: Number(m[1]) * 3600 + Number(m[2]) * 60, estado: null };
  m = RE_HMS.exec(raw);
  if (m) {
    const min = Number(m[2]);
    const s = Number(m[3]);
    if (min > 59 || s > 59) return null;
    return { segundos: Number(m[1]) * 3600 + min * 60 + s, estado: null };
  }
  m = RE_MS.exec(raw);
  if (m) return { segundos: Number(m[1]) * 60 + Number(m[2]), estado: null };
  m = RE_QUOTE.exec(raw);
  if (m) return { segundos: Number(m[1]) * 60 + Number(m[2]), estado: null };
  return null;
}

/** Digits only → append º. Anything else is kept. */
export function normalizarPosicion(texto) {
  const t = String(texto ?? '').trim();
  if (/^\d+$/.test(t)) return `${t}º`;
  return t;
}

export function estadoDe(tiempo, posicion) {
  const t = String(tiempo ?? '').trim().toUpperCase();
  if (ESTADOS.includes(t)) return t;
  const p = String(posicion ?? '').trim().toUpperCase();
  if (ESTADOS.includes(p)) return p;
  return null;
}

export function fechaValida(anio, mes, dia) {
  if (!Number.isInteger(anio) || !Number.isInteger(mes) || !Number.isInteger(dia)) return false;
  if (mes < 1 || mes > 12 || dia < 1 || dia > 31) return false;
  const dt = new Date(Date.UTC(anio, mes - 1, dia));
  return dt.getUTCFullYear() === anio && dt.getUTCMonth() === mes - 1 && dt.getUTCDate() === dia;
}

export function isoFecha(anio, mes, dia) {
  const p = (n) => String(n).padStart(2, '0');
  return `${anio}-${p(mes)}-${p(dia)}`;
}

export function partesFecha(fecha) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(fecha ?? ''));
  if (!m) return null;
  return { anio: Number(m[1]), mes: Number(m[2]), dia: Number(m[3]) };
}

export function formatoDiaMes(fecha) {
  const p = partesFecha(fecha);
  if (!p) return '';
  const z = (n) => String(n).padStart(2, '0');
  return `${z(p.dia)}/${z(p.mes)}`;
}

export function hoyISO() {
  const d = new Date();
  return isoFecha(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

export function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));
}

/** NBSP, thin space, LRM/RLM, en/em dash, tabs. LRM/RLM are removed (same as the reference). */
export function normLinea(s) {
  return String(s)
    .replaceAll('\u00a0', ' ')
    .replaceAll('\u2009', ' ')
    .replaceAll('\u200e', '')
    .replaceAll('\u200f', '')
    .replaceAll('\u2013', '-')
    .replaceAll('\u2014', '-')
    .replaceAll('\t', ' ');
}
