import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { test } from 'node:test';
import { parseNotas } from '../js/parser.js';

const root = join(import.meta.dirname, '..');

function archivos(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    if (name === '.git' || name === 'node_modules') continue;
    const abs = join(dir, name);
    const rel = abs.slice(root.length + 1);
    if (rel === 'handoff' || rel.startsWith('handoff/') || rel === 'tests/fixtures' || rel.startsWith('tests/fixtures/')) continue;
    if (statSync(abs).isDirectory()) archivos(abs, acc);
    else if (['.js', '.json', '.html', '.css'].includes(extname(name))) acc.push(abs);
  }
  return acc;
}

test('fuera de las muestras no hay líneas de carrera con tiempo', () => {
  const lista = archivos(root);
  assert.ok(lista.some((p) => p.endsWith('categories.js')));
  const problemas = [];
  for (const abs of lista) {
    const parsed = parseNotas(readFileSync(abs, 'utf8'));
    for (const y of parsed.anios) {
      for (const c of y.carreras) {
        if (c.tiempo) problemas.push(`${abs.slice(root.length + 1)}:${c.linea} ${c.nombre} ${c.tiempo}`);
      }
    }
  }
  assert.deepEqual(problemas, []);
});
