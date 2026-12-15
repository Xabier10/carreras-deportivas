import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { ubicar } from '../js/categories.js';
import { parseNotas } from '../js/parser.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const g = JSON.parse(readFileSync(join(root, 'tests/fixtures/gazetteer_muestra.json'), 'utf8'));

test('al menos el 80 % de la muestra tiene lugar y los casos concretos cuadran', () => {
  const parsed = parseNotas(readFileSync(join(root, 'tests/fixtures/muestra.txt'), 'utf8'));
  let n = 0;
  let hit = 0;
  for (const y of parsed.anios) {
    for (const c of y.carreras) {
      n += 1;
      if (ubicar(c.nombre, g)) hit += 1;
    }
  }
  assert.equal(n, 487);
  assert.ok(hit / n >= 0.8, `${hit}/${n}`);
  assert.equal(ubicar('Sprint Villafalsa', g), 'Villafalsa');
  assert.equal(ubicar('Puentequimeraløbet', g), 'Puentequimera');
  assert.equal(ubicar('San Silvestre Casaaparente', g), 'Casaaparente');
  assert.equal(ubicar('Sprint Villafalsa Peñaaparente', g), 'Peñaaparente');
  assert.equal(ubicar('Triatlón Ficticia', g), null);
  assert.equal(ubicar('Hedeløbet X', { pueblos: ['Hede'], regiones: [], alias: {} }), 'Hede');
});

test('el gazetteer incorporado reconoce pueblos y prefiere el último pueblo', () => {
  assert.equal(ubicar('Triatlón Bilbao'), 'Bilbao');
  assert.equal(ubicar('Maratón Santander'), 'Santander');
  assert.equal(ubicar('Herning Triathlon'), 'Herning');
  assert.equal(ubicar('Hamburg Marathon'), 'Hamburg');
  assert.equal(ubicar('Fuglsang søløbet'), 'Fuglsang Sø');
  assert.equal(ubicar('Triatlón Bilbao Mallorca'), 'Bilbao');
  assert.equal(ubicar('Sprint Bilbao Santander'), 'Santander');
  assert.equal(ubicar('Ceres'), 'Ceres Park');
  assert.equal(ubicar('Donosti'), 'Donostia');
  assert.equal(ubicar('Sin lugar conocido xyz'), null);
});
