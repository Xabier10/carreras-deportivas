/** Port of handoff/reference/export_notes.py. Races are ordered by date. */

import { contar } from './summary.js';
import { partesFecha } from './util.js';

export const SEP = '-'.repeat(42);

export function letraAnio(anio, primero) {
  const i = anio - primero;
  if (i < 26) return String.fromCharCode(65 + i);
  return String.fromCharCode(65 + Math.floor(i / 26) - 1) + String.fromCharCode(65 + (i % 26));
}

function campos(r) {
  const p = r.fecha ? partesFecha(r.fecha) : null;
  return {
    anio: r.anio ?? p?.anio,
    dia: r.dia ?? p?.dia,
    mes: r.mes ?? p?.mes,
    nombre: r.nombre,
    tiempo: r.tiempo || '',
    posicion: r.posicion || '',
    notas: r.notas || '',
    tipo: r.tipo,
    distancia: r.distancia,
    repeticiones: r.repeticiones || 1,
  };
}

export function generarNotas(carreras) {
  const groups = new Map();
  (carreras || []).forEach((raw, idx) => {
    const r = campos(raw);
    if (!groups.has(r.anio)) groups.set(r.anio, []);
    groups.get(r.anio).push({ ...r, _i: idx });
  });
  const years = [...groups.keys()].filter((y) => y != null).sort((a, b) => a - b);
  if (!years.length) return 'Competiciones\n';
  const letter = (y) => letraAnio(y, years[0]);
  const out = ['Competiciones', ''];
  const totTri = [0, 0, 0, 0, 0, 0];
  const totDu = [0, 0, 0, 0];
  let TT = 0;
  let DD = 0;
  let RR = 0;
  for (const y of years) {
    const list = groups.get(y).sort((a, b) => a.mes - b.mes || a.dia - b.dia || a._i - b._i);
    out.push(String(y));
    for (const r of list) {
      const parts = [`${String(r.dia).padStart(2, '0')}/${String(r.mes).padStart(2, '0')}`, r.nombre];
      if (r.tiempo) parts.push(r.tiempo);
      if (r.posicion) parts.push(r.posicion);
      if (r.notas) parts.push(r.notas);
      out.push(parts.join('  '));
    }
    const c = contar(list);
    out.push('');
    out.push(`${c.R}/${c.T}  (${c.tri.join('-')}) - (${c.du.join('-')})  ${c.D}`);
    out.push(`T${letter(y)}=${c.T}`);
    out.push(`D${letter(y)}=${c.D}`);
    out.push(`R${letter(y)}=${c.R}`);
    if (y !== years[years.length - 1]) out.push(SEP);
    for (let i = 0; i < 6; i++) totTri[i] += c.tri[i];
    for (let i = 0; i < 4; i++) totDu[i] += c.du[i];
    TT += c.T;
    DD += c.D;
    RR += c.R;
  }
  out.push('');
  out.push(`Supersprint  ${totTri[0]} - ${totDu[0]}`);
  out.push(`Sprint  ${totTri[1]} - ${totDu[1]}`);
  out.push(`Olímpico  ${totTri[2]} - ${totDu[2]}`);
  out.push(`Half  ${totTri[3]} - ${totDu[3]}`);
  out.push(`Ironman  ${totTri[4]}`);
  out.push(`LD  ${totTri[5]}`);
  out.push('');
  out.push(`Total  ${TT} - ${DD}`);
  out.push(String(RR));
  out.push('');
  for (const [k, v] of [
    ['T', TT],
    ['D', DD],
    ['R', RR],
  ]) {
    out.push(`${k}=${years.map((y) => k + letter(y)).join('+')} = ${v}`);
    out.push('');
  }
  return out.join('\n');
}
