import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GAZETTEER, indiceGazetteer } from '../js/categories.js';
import { banderaHtml, emojiBandera, paisDe } from '../js/paises.js';

test('cada lugar del gazetteer integrado tiene país', () => {
  const sinPais = [...new Set(indiceGazetteer(GAZETTEER).map((e) => e.vis))].filter((v) => !paisDe(v));
  assert.deepEqual(sinPais, []);
});

test('Euskal Herria lleva la ikurriña, el resto su bandera', () => {
  for (const l of ['Bilbao', 'Donostia', 'Pamplona', 'Vitoria', 'Tudela', 'St. Pée-sur-Nivelle', 'Côte Basque', 'Getxo']) {
    assert.equal(paisDe(l), 'EH', l);
  }
  assert.equal(paisDe('Santander'), 'ES');
  assert.equal(paisDe('Castro Urdiales'), 'ES');
  assert.equal(paisDe('Herning'), 'DK');
  assert.equal(paisDe('Hamburg'), 'DE');
  assert.equal(paisDe('Kona'), 'US');
  assert.equal(paisDe('Marseille'), 'FR');
  assert.match(banderaHtml('EH'), /<svg class="ikurrina"/);
  assert.match(banderaHtml('EH'), /aria-label="Euskal Herria"/);
  assert.equal(emojiBandera('ES'), '\u{1F1EA}\u{1F1F8}');
  assert.ok(banderaHtml('DK').includes(emojiBandera('DK')));
  assert.equal(banderaHtml(null), '');
  assert.equal(banderaHtml('ZZ'), '');
});

test('texto libre y lugares del usuario', () => {
  assert.equal(paisDe('Zarautz, Gipuzkoa'), 'EH');
  assert.equal(paisDe('Pueblo Inventado (Dinamarca)'), 'DK');
  assert.equal(paisDe('Lugar desconocido'), null);
  assert.equal(paisDe(''), null);
  assert.equal(paisDe('Villafalsa', new Map([['villafalsa', 'PT']])), 'PT');
  assert.equal(paisDe('Villafalsa', { villafalsa: 'XX' }), null);
});
