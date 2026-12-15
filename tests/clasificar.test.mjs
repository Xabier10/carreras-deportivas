import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { clasificar, distanciaDe } from '../js/categories.js';
import { parseNotas } from '../js/parser.js';
import { contar } from '../js/summary.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const text = readFileSync(join(root, 'tests/fixtures/muestra.txt'), 'utf8');

test('los contadores de la muestra coinciden con las reglas en los 15 años y en el total', () => {
  const parsed = parseNotas(text);
  const todas = [];
  for (const y of parsed.anios) {
    const records = y.carreras.map((r) => {
      const c = clasificar(r.nombre, r.segundos);
      return { tipo: c.tipo, distancia: c.distancia, repeticiones: c.repeticiones };
    });
    const cnt = contar(records);
    assert.equal(cnt.T, y.resumen.T, `T ${y.anio}`);
    assert.equal(cnt.D, y.resumen.D, `D ${y.anio}`);
    assert.deepEqual(cnt.tri, y.resumen.tri, `tri ${y.anio}`);
    assert.deepEqual(cnt.du, y.resumen.du, `du ${y.anio}`);
    todas.push(...records);
  }
  const g = contar(todas);
  assert.deepEqual(g.tri, [20, 116, 62, 59, 11, 2]);
  assert.deepEqual(g.du, [4, 54, 8, 8]);
  assert.equal(g.T, 270);
  assert.equal(g.D, 74);
  assert.equal(g.R, 487);
  assert.deepEqual(parsed.totales.supersprint, [20, 4]);
  assert.deepEqual(parsed.totales.sprint, [116, 54]);
  assert.deepEqual(parsed.totales.olimpico, [62, 8]);
  assert.deepEqual(parsed.totales.half, [59, 8]);
  assert.deepEqual(parsed.totales.ironman, [11, null]);
  assert.deepEqual(parsed.totales.ld, [2, null]);
  assert.deepEqual(parsed.totales.total, [270, 74]);
  assert.equal(parsed.totales.formula_T, 270);
  assert.equal(parsed.totales.formula_D, 74);
  assert.equal(parsed.totales.formula_R, 487);
});

test('la distancia forzada respeta el tipo', () => {
  assert.equal(distanciaDe('Ironman X', null, 'Duatlón'), 'Sprint');
  assert.equal(distanciaDe('Carrera', null, 'Carrera a pie'), null);
});
