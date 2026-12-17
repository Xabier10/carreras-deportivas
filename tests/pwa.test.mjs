import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(join(root, rel), 'utf8');

function pngSize(rel) {
  const buf = readFileSync(join(root, rel));
  assert.equal(buf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(buf.subarray(12, 16).toString('ascii'), 'IHDR');
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}

function quitarComentarios(src, ext) {
  if (ext === '.html') return src.replace(/<!--[\s\S]*?-->/g, '');
  if (ext === '.css') return src.replace(/\/\*[\s\S]*?\*\//g, '');
  return src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1');
}

test('manifest, iconos, html y service worker', () => {
  const manifest = JSON.parse(read('manifest.json'));
  assert.equal(manifest.name, 'Carreras');
  assert.equal(manifest.short_name, 'Carreras');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, './');
  assert.ok(manifest.theme_color);
  const sizes = new Set((manifest.icons || []).map((i) => i.sizes));
  assert.ok(sizes.has('180x180'));
  assert.ok(sizes.has('512x512'));
  assert.deepEqual(pngSize('icons/icon-180.png'), { w: 180, h: 180 });
  assert.deepEqual(pngSize('icons/icon-512.png'), { w: 512, h: 512 });
  assert.deepEqual(pngSize('icons/icon-maskable-512.png'), { w: 512, h: 512 });

  const html = read('index.html');
  assert.match(html, /viewport-fit=cover/);
  assert.match(html, /maximum-scale=1/);
  assert.match(html, /user-scalable=no/);
  assert.match(html, /apple-mobile-web-app-capable/);
  assert.match(html, /apple-touch-icon/);
  assert.match(html, /rel="manifest"/);
  assert.match(html, /lang="es"/);

  const sw = read('sw.js');
  const version = sw.match(/const VERSION = '([^']+)'/);
  assert.ok(version, 'const VERSION');
  assert.match(html, new RegExp(`id="version"[^>]*>${version[1]}`));
  assert.match(sw, /skipWaiting/);
  assert.match(sw, /clients\.claim/);
  assert.equal(sw.includes('handoff'), true);
  assert.match(sw, /handoff/);

  const bloque = sw.match(/const PRECACHE = \[([\s\S]*?)\];/);
  assert.ok(bloque);
  const files = [...bloque[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  assert.ok(files.length > 5);
  for (const rel of files) {
    assert.equal(rel.includes('handoff'), false, rel);
    const path = rel.replace(/^\.\//, '');
    if (!path) {
      assert.ok(existsSync(join(root, 'index.html')));
      continue;
    }
    assert.ok(existsSync(join(root, path)), rel);
  }

  const css = read('css/app.css');
  assert.match(css, /prefers-color-scheme:\s*dark/);
  assert.match(css, /safe-area-inset/);
  assert.equal(version[1], 'carreras-v6');
  assert.match(read('index.html'), /id="version">carreras-v6</);
  assert.match(sw, /cache: 'reload'/);
});

test('el scroll de las pestañas vuelve arriba y la etiqueta de tipo no se estira', () => {
  const css = read('css/app.css');
  assert.match(css, /\.chip\s*\{[^}]*align-self:\s*flex-start/);
  assert.match(css, /\.chip\s*\{[^}]*white-space:\s*nowrap/);
  assert.match(css, /overflow-anchor:\s*none/);
  const app = read('js/app.js');
  assert.match(app, /scrollTop = 0/);
  assert.match(app, /if \(cambia\) subirScroll\(\)/);
});

test('la app no carga URLs http(s)', () => {
  const files = [
    'index.html', 'manifest.json', 'sw.js', 'css/app.css',
    'js/app.js', 'js/db.js', 'js/parser.js', 'js/categories.js',
    'js/notes-format.js', 'js/summary.js', 'js/util.js', 'js/paises.js', 'package.json',
  ];
  for (const rel of files) {
    const ext = rel.slice(rel.lastIndexOf('.'));
    const limpio = quitarComentarios(read(rel), ext);
    assert.equal(/https?:\/\//.test(limpio), false, rel);
  }
});
