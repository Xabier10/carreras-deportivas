import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizarPosicion, parseTiempo } from '../js/util.js';

test('todas las formas de tiempo', () => {
  assert.equal(parseTiempo('1h09min').segundos, 4140);
  assert.equal(parseTiempo('2h24m').segundos, 2 * 3600 + 24 * 60);
  assert.equal(parseTiempo('1h02').segundos, 3720);
  assert.equal(parseTiempo('4h15+5').segundos, 4 * 3600 + 15 * 60);
  assert.equal(parseTiempo('2h49.').segundos, 2 * 3600 + 49 * 60);
  assert.equal(parseTiempo('31:07').segundos, 31 * 60 + 7);
  assert.equal(parseTiempo('72:36').segundos, 72 * 60 + 36);
  assert.equal(parseTiempo('2’01”').segundos, 121);
  assert.equal(parseTiempo('2\'01"').segundos, 121);
  assert.equal(parseTiempo('1:09:30').segundos, 3600 + 9 * 60 + 30);
  for (const estado of ['DNF', 'DQ', 'DSQ', 'DNS']) {
    const p = parseTiempo(estado);
    assert.equal(p.segundos, null);
    assert.equal(p.estado, estado);
  }
  assert.equal(parseTiempo('no-es-tiempo'), null);
});

test('normalizar posición', () => {
  assert.equal(normalizarPosicion('14'), '14º');
  assert.equal(normalizarPosicion(' 14 '), '14º');
  assert.equal(normalizarPosicion('14º/3º'), '14º/3º');
  assert.equal(normalizarPosicion('93°/1°'), '93°/1°');
  assert.equal(normalizarPosicion(''), '');
});
