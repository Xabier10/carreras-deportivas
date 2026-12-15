/** Port of handoff/reference/parse.py. Pure: no DOM, no IndexedDB. */

import { estadoDe, fechaValida, isoFecha, normLinea, parseTiempo } from './util.js';

const RE_YEAR = /^(19|20)\d\d$/;
const RE_SUMMARY = /^(\d+)\s*\/\s*(\d+)\s*\(\s*([\d\- ]+?)\s*\)\s*-\s*\(\s*([\d\- ]+?)\s*\)\s*(\d+)$/;
const RE_COUNTER = /^([TDR])([A-Z]{1,2})\s*=\s*(\d+)$/;
const RE_SEP = /^-{5,}$/;
const RE_DATE = /^(\d{1,2})\/(\d{1,2})(?=\D|$)\s*(.*)$/;
const RE_TOT_ROW = /^(Supersprint|Sprint|Ol[ií]mpico|Half|Ironman|LD|Total)\s+(\d+)(?:\s*-\s*(\d+))?$/i;
const RE_TOT_FORMULA = /^([TDR])\s*=\s*[A-Z+= ]+?=\s*(\d+)$/;
const RE_POS = /^\(?(\d+[\u00ba\u00b0\u00aa:]?|\/)(?:\/?\d*[\u00ba\u00b0]?)*\)?!?$/;
const STATUS = new Set(['DNF', 'DQ', 'DSQ', 'DNS']);

function tokens(rest) {
  if (!rest || !String(rest).trim()) return [];
  return String(rest).trim().split(/\s+/);
}

function isPos(tok) {
  if (STATUS.has(tok.toUpperCase())) return true;
  if (!/[\d/]/.test(tok)) return false;
  return RE_POS.test(tok);
}

function parseCarreraResto(rest) {
  const toks = tokens(rest);
  const notes = [];
  let timeI = null;
  for (let i = 0; i < toks.length; i++) {
    if (i >= 1 && parseTiempo(toks[i])) {
      timeI = i;
      break;
    }
  }
  let time = null;
  let pos = null;
  let afterI = toks.length;
  let endName;
  if (timeI != null) {
    time = toks[timeI];
    endName = timeI;
    afterI = timeI + 1;
  } else {
    endName = toks.length;
    while (endName > 1 && isPos(toks[endName - 1])) endName -= 1;
    afterI = endName;
    if (
      endName < toks.length &&
      endName > 1 &&
      toks.length - endName >= 2 &&
      /^\d{2,3}$/.test(toks[endName])
    ) {
      timeI = endName;
      time = toks[endName];
      afterI = endName + 1;
    }
  }
  let nameEnd = endName;
  while (nameEnd > 1 && /^\([^)]*\)$/.test(toks[nameEnd - 1])) {
    notes.unshift(toks[nameEnd - 1]);
    nameEnd -= 1;
  }
  let k = afterI;
  while (k < toks.length && /^\(\s*\d{1,3}[:h]\d{2}\s*\)$/.test(toks[k])) {
    notes.push(toks[k]);
    k += 1;
  }
  if (k < toks.length) {
    pos = toks[k];
    notes.push(...toks.slice(k + 1));
  }
  let segundos = null;
  if (time) {
    const p = parseTiempo(time);
    if (p) segundos = p.segundos;
    else if (/^\d{2,3}$/.test(time)) segundos = Number(time) * 60;
  }
  const estado = estadoDe(time, pos);
  return {
    nombre: toks.slice(0, nameEnd).join(' '),
    tiempo: time,
    segundos,
    posicion: pos,
    notas: notes.join(' ') || null,
    estado,
  };
}

function enteros(grupo) {
  return grupo.split('-').map((x) => Number(x.trim()));
}

/**
 * parseNotas(text) → { anios, totales, avisos, ignoradas }
 * anios: [{ anio, carreras, resumen, contadores }]
 * avisos: [{ tipo, linea, texto }]
 */
export function parseNotas(text) {
  const anios = [];
  let cur = null;
  const totales = {};
  const avisos = [];
  let noVacias = 0;
  let nCarreras = 0;
  const lines = String(text ?? '').split(/\r\n|\n|\r/);
  for (let i = 0; i < lines.length; i++) {
    const ln = i + 1;
    const line = normLinea(lines[i]).trim();
    if (!line) continue;
    noVacias += 1;
    if (RE_SEP.test(line)) continue;
    if (RE_YEAR.test(line)) {
      cur = { anio: Number(line), carreras: [], resumen: null, contadores: {} };
      anios.push(cur);
      continue;
    }
    let m = RE_SUMMARY.exec(line);
    if (m && cur) {
      cur.resumen = {
        R: Number(m[1]),
        T: Number(m[2]),
        tri: enteros(m[3]),
        du: enteros(m[4]),
        D: Number(m[5]),
      };
      continue;
    }
    m = RE_COUNTER.exec(line);
    if (m && cur) {
      cur.contadores[m[1]] = { letra: m[2], n: Number(m[3]) };
      continue;
    }
    m = RE_TOT_ROW.exec(line);
    if (m) {
      const k = m[1].toLowerCase().replaceAll('í', 'i').replaceAll('Í', 'i');
      totales[k] = [Number(m[2]), m[3] != null ? Number(m[3]) : null];
      continue;
    }
    m = RE_TOT_FORMULA.exec(line);
    if (m) {
      totales[`formula_${m[1]}`] = Number(m[2]);
      continue;
    }
    if (/^\d{3,}$/.test(line) && cur) {
      totales.R = Number(line);
      continue;
    }
    m = RE_DATE.exec(line);
    if (m && cur) {
      const dia = Number(m[1]);
      const mes = Number(m[2]);
      if (!fechaValida(cur.anio, mes, dia)) {
        avisos.push({ tipo: 'fecha-invalida', linea: ln, texto: line });
        continue;
      }
      const race = parseCarreraResto(m[3]);
      race.anio = cur.anio;
      race.dia = dia;
      race.mes = mes;
      race.linea = ln;
      race.fecha = isoFecha(cur.anio, mes, dia);
      cur.carreras.push(race);
      nCarreras += 1;
      continue;
    }
    if (ln > 1) {
      avisos.push({ tipo: 'no-reconocida', linea: ln, texto: line });
    }
  }
  return { anios, totales, avisos, ignoradas: noVacias - nCarreras };
}
