import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { clasificar } from '../js/categories.js';
import { parseNotas } from '../js/parser.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const fixture = (name) => readFileSync(join(root, 'tests/fixtures', name), 'utf8');

test('casos del parser y la clasificación', () => {
  const cases = JSON.parse(fixture('parser-cases.json'));
  assert.equal(cases.length, 26);
  for (const c of cases) {
    const parsed = parseNotas(`2020\n${c.linea}\n`);
    assert.equal(parsed.anios.length, 1, c.linea);
    assert.equal(parsed.anios[0].carreras.length, 1, c.linea);
    const r = parsed.anios[0].carreras[0];
    const e = c.esperado;
    for (const f of ['dia', 'mes', 'nombre', 'tiempo', 'segundos', 'posicion', 'notas', 'estado']) {
      assert.equal(r[f], e[f], `${f} en ${c.linea}`);
    }
    assert.equal(r.fecha, `2020-${String(e.mes).padStart(2, '0')}-${String(e.dia).padStart(2, '0')}`);
    const cl = clasificar(r.nombre, r.segundos);
    assert.equal(cl.tipo, e.tipo, c.linea);
    assert.equal(cl.distancia, e.distancia, c.linea);
    assert.equal(cl.repeticiones, e.repeticiones, c.linea);
  }
});

test('la muestra tiene 15 años, 487 carreras y ningún aviso de línea no reconocida', () => {
  const parsed = parseNotas(fixture('muestra.txt'));
  assert.equal(parsed.anios.length, 15);
  assert.deepEqual(parsed.anios.map((y) => y.anio), [2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026]);
  let total = 0;
  for (const y of parsed.anios) {
    total += y.carreras.length;
    assert.ok(y.resumen, `resumen ${y.anio}`);
    assert.equal(y.carreras.length, y.resumen.R, `R ${y.anio}`);
    assert.equal(y.contadores.R.n, y.resumen.R, `contador R ${y.anio}`);
    assert.equal(y.contadores.R.n, y.carreras.length);
  }
  assert.equal(total, 487);
  assert.equal(parsed.totales.R, 487);
  assert.equal(parsed.avisos.filter((a) => a.tipo === 'no-reconocida').length, 0);
  const y2026 = parsed.anios.find((y) => y.anio === 2026);
  const i26 = y2026.carreras.findIndex((r) => r.mes === 4 && r.dia === 26);
  const i4 = y2026.carreras.findIndex((r) => r.mes === 4 && r.dia === 4);
  assert.ok(i26 >= 0 && i4 > i26, 'el archivo no trae las fechas ordenadas');
});

test('fecha inválida avisa y no crea carrera; el título no es un aviso', () => {
  const mala = parseNotas('2020\n31/02  Foo  1h00\n');
  assert.equal(mala.anios[0].carreras.length, 0);
  assert.equal(mala.avisos.length, 1);
  assert.equal(mala.avisos[0].tipo, 'fecha-invalida');
  const titulo = parseNotas('Competiciones\n2020\n01/05  Prueba  1h00\n');
  assert.equal(titulo.avisos.length, 0);
  assert.equal(titulo.anios[0].carreras.length, 1);
  const rara = parseNotas('2020\nesto no es una carrera\n');
  assert.equal(rara.avisos[0].tipo, 'no-reconocida');
});

test('acepta h:mm:ss y un año 19xx', () => {
  const p = parseNotas('1999\n01/05  Prueba  1:09:30  4\n');
  const r = p.anios[0].carreras[0];
  assert.equal(r.anio, 1999);
  assert.equal(r.tiempo, '1:09:30');
  assert.equal(r.segundos, 4170);
  assert.equal(r.posicion, '4');
});
