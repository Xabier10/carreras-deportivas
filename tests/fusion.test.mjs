import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { parseNotas } from '../js/parser.js';
import { fusionarListas, reemplazarLista } from '../js/summary.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

test('fusionar la muestra dos veces no añade; reemplazar deja 487', () => {
  const parsed = parseNotas(readFileSync(join(root, 'tests/fixtures/muestra.txt'), 'utf8'));
  const races = parsed.anios.flatMap((y) => y.carreras);
  assert.equal(races.length, 487);
  const una = fusionarListas([], races);
  assert.equal(una.anadidas, 487);
  assert.equal(una.carreras.length, 487);
  const dos = fusionarListas(una.carreras, races);
  assert.equal(dos.anadidas, 0);
  assert.equal(dos.omitidas, 487);
  assert.equal(dos.carreras.length, 487);
  assert.equal(reemplazarLista(races).length, 487);
  const extra = fusionarListas(una.carreras, [{ fecha: '2020-01-01', nombre: 'Nueva prueba' }]);
  assert.equal(extra.anadidas, 1);
  assert.equal(extra.carreras.length, 488);
});
