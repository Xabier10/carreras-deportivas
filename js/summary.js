/** Counting, yearly rollups and import merge. Pure. */

import { fold } from './categories.js';
import { DISTANCIAS_DU, DISTANCIAS_TRI, TIPOS } from './categories.js';

export { DISTANCIAS_DU, DISTANCIAS_TRI, TIPOS };

export function claveCarrera(c) {
  return `${c.fecha}|${fold(c.nombre)}`;
}

export function contar(carreras) {
  const tri = [0, 0, 0, 0, 0, 0];
  const du = [0, 0, 0, 0];
  let T = 0;
  let D = 0;
  const porTipo = {};
  for (const tipo of TIPOS) porTipo[tipo] = 0;
  let triPruebas = 0;
  let duPruebas = 0;
  let restoPruebas = 0;
  for (const r of carreras) {
    const n = r.repeticiones || 1;
    const tipo = r.tipo || 'Otros';
    porTipo[tipo] = (porTipo[tipo] || 0) + 1;
    if (tipo === 'Triatlón') {
      triPruebas += 1;
      T += n;
      const i = DISTANCIAS_TRI.indexOf(r.distancia);
      if (i >= 0) tri[i] += n;
    } else if (tipo === 'Duatlón') {
      duPruebas += 1;
      D += n;
      const i = DISTANCIAS_DU.indexOf(r.distancia);
      if (i >= 0) du[i] += n;
    } else {
      restoPruebas += 1;
    }
  }
  return {
    R: carreras.length,
    T,
    D,
    tri,
    du,
    porTipo,
    triPruebas,
    duPruebas,
    restoPruebas,
  };
}

/** Newest year first. */
export function porAnio(carreras) {
  const map = new Map();
  for (const c of carreras) {
    if (!map.has(c.anio)) map.set(c.anio, []);
    map.get(c.anio).push(c);
  }
  return [...map.keys()]
    .sort((a, b) => b - a)
    .map((anio) => ({ anio, ...contar(map.get(anio)) }));
}

/** Oldest year first, one record = one unit, for the bar chart. */
export function barrasAnio(carreras) {
  const map = new Map();
  for (const c of carreras) {
    if (!map.has(c.anio)) map.set(c.anio, { anio: c.anio, tri: 0, du: 0, resto: 0 });
    const b = map.get(c.anio);
    if (c.tipo === 'Triatlón') b.tri += 1;
    else if (c.tipo === 'Duatlón') b.du += 1;
    else b.resto += 1;
  }
  return [...map.values()].sort((a, b) => a.anio - b.anio);
}

export function fusionarListas(existentes, entrantes) {
  const seen = new Set(existentes.map(claveCarrera));
  const add = [];
  for (const n of entrantes) {
    const k = claveCarrera(n);
    if (seen.has(k)) continue;
    seen.add(k);
    add.push(n);
  }
  return {
    carreras: existentes.concat(add),
    nuevas: add,
    anadidas: add.length,
    omitidas: entrantes.length - add.length,
  };
}

export function reemplazarLista(nuevas) {
  return nuevas.slice();
}

export function tupla(tri, du) {
  return `(${tri.join('-')}) - (${du.join('-')})`;
}
