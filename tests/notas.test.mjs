import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { clasificar } from '../js/categories.js';
import { generarNotas, letraAnio, SEP } from '../js/notes-format.js';
import { parseNotas } from '../js/parser.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function clave(parsed) {
  return parsed.anios.flatMap((y) => y.carreras.map((r) => [r.anio, r.dia, r.mes, r.nombre, r.tiempo, r.posicion, r.notas]));
}

test('ida y vuelta de la muestra en formato Notas', () => {
  const parsed = parseNotas(readFileSync(join(root, 'tests/fixtures/muestra.txt'), 'utf8'));
  const records = parsed.anios.flatMap((y) => y.carreras.map((r) => {
    const c = clasificar(r.nombre, r.segundos);
    return { ...r, tipo: c.tipo, distancia: c.distancia, repeticiones: c.repeticiones };
  }));
  const texto = generarNotas(records);
  const otra = parseNotas(texto);
  const ordenar = (filas) => filas.map((f) => f.join('|')).sort();
  assert.deepEqual(ordenar(clave(parsed)), ordenar(clave(otra)));
  assert.equal(parsed.anios.length, otra.anios.length);
  for (let i = 0; i < parsed.anios.length; i++) {
    const a = parsed.anios[i].resumen;
    const b = otra.anios[i].resumen;
    assert.equal(parsed.anios[i].anio, otra.anios[i].anio);
    assert.equal(a.R, b.R);
    assert.equal(a.T, b.T);
    assert.equal(a.D, b.D);
    assert.deepEqual(a.tri, b.tri);
    assert.deepEqual(a.du, b.du);
  }
  assert.deepEqual(parsed.totales.total, otra.totales.total);
  assert.equal(parsed.totales.R, otra.totales.R);
  assert.equal(parsed.totales.formula_T, otra.totales.formula_T);
  assert.equal(parsed.totales.formula_D, otra.totales.formula_D);
  assert.equal(parsed.totales.formula_R, otra.totales.formula_R);
  const lineas = texto.split('\n');
  assert.equal(lineas.filter((l) => l === SEP).length, 14);
  assert.equal(texto.slice(texto.indexOf('\n2026\n')).includes(SEP), false);
  assert.equal(lineas.includes('T=TA+TB+TC+TD+TE+TF+TG+TH+TI+TJ+TK+TL+TM+TN+TO = 270'), true);
  assert.equal(lineas.includes('D=DA+DB+DC+DD+DE+DF+DG+DH+DI+DJ+DK+DL+DM+DN+DO = 74'), true);
  assert.equal(lineas.includes('R=RA+RB+RC+RD+RE+RF+RG+RH+RI+RJ+RK+RL+RM+RN+RO = 487'), true);
  const y = otra.anios.find((a) => a.anio === 2026);
  const i4 = y.carreras.findIndex((r) => r.mes === 4 && r.dia === 4);
  const i26 = y.carreras.findIndex((r) => r.mes === 4 && r.dia === 26);
  assert.ok(i4 >= 0 && i4 < i26, 'la exportación ordena por fecha');
});

test('las letras de año saltan los huecos y pasan a dos letras', () => {
  assert.equal(letraAnio(2012, 2012), 'A');
  assert.equal(letraAnio(2026, 2012), 'O');
  assert.equal(letraAnio(2038, 2012), 'AA');
  const texto = generarNotas([
    { anio: 2000, dia: 1, mes: 1, nombre: 'Una', tipo: 'Otros', repeticiones: 1 },
    { anio: 2002, dia: 2, mes: 3, nombre: 'Otra', tipo: 'Otros', repeticiones: 1 },
  ]);
  assert.match(texto, /TA=0/);
  assert.match(texto, /TC=0/);
  assert.equal(texto.includes('TB='), false);
  assert.match(texto, /T=TA\+TC = 0/);
  const seps = texto.split('\n').filter((l) => l === SEP);
  assert.equal(seps.length, 1);
  assert.equal(texto.slice(texto.lastIndexOf('RC=1')).includes(SEP), false);
});
