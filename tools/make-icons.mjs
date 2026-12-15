/**
 * Dependency-free PNG writer (zlib + CRC32). Flag and runner on a solid colour.
 * Usage: node tools/make-icons.mjs
 */
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

function crc32(buf) {
  let c = ~0;
  for (const b of buf) {
    c ^= b;
    for (let i = 0; i < 8; i++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const t = Buffer.from(type);
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([t, data]);
  const sum = Buffer.alloc(4);
  sum.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, sum]);
}

function png(width, height, pixel) {
  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const row = y * stride;
    raw[row] = 0;
    for (let x = 0; x < width; x++) {
      const [r, g, b, a] = pixel(x, y, width, height);
      const i = row + 1 + x * 4;
      raw[i] = r;
      raw[i + 1] = g;
      raw[i + 2] = b;
      raw[i + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function distSeg(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const l2 = dx * dx + dy * dy;
  let t = l2 ? ((px - x1) * dx + (py - y1) * dy) / l2 : 0;
  t = Math.max(0, Math.min(1, t));
  const x = x1 + t * dx;
  const y = y1 + t * dy;
  return Math.hypot(px - x, py - y);
}

function inTri(px, py, ax, ay, bx, by, cx, cy) {
  const v0x = cx - ax;
  const v0y = cy - ay;
  const v1x = bx - ax;
  const v1y = by - ay;
  const v2x = px - ax;
  const v2y = py - ay;
  const dot = (x1, y1, x2, y2) => x1 * x2 + y1 * y2;
  const d00 = dot(v0x, v0y, v0x, v0y);
  const d01 = dot(v0x, v0y, v1x, v1y);
  const d11 = dot(v1x, v1y, v1x, v1y);
  const d02 = dot(v0x, v0y, v2x, v2y);
  const d12 = dot(v1x, v1y, v2x, v2y);
  const inv = 1 / (d00 * d11 - d01 * d01);
  const u = (d11 * d02 - d01 * d12) * inv;
  const v = (d00 * d12 - d01 * d02) * inv;
  return u >= 0 && v >= 0 && u + v <= 1;
}

function mix(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
    255,
  ];
}

function pixel(x, y, S, maskable) {
  const bg = [15, 76, 92, 255];
  const ink = [247, 251, 252, 255];
  const flag = [242, 169, 59, 255];
  const m = maskable ? 0.18 : 0.08;
  const nx = ((x + 0.5) / S - m) / (1 - 2 * m);
  const ny = ((y + 0.5) / S - m) / (1 - 2 * m);
  if (nx < -0.02 || ny < -0.02 || nx > 1.02 || ny > 1.02) return bg;
  const scale = S * (1 - 2 * m);
  const d = (x1, y1, x2, y2) => distSeg(nx, ny, x1, y1, x2, y2) * scale;
  const head = Math.hypot(nx - 0.66, ny - 0.34) * scale;
  let coverFlag = inTri(nx, ny, 0.28, 0.2, 0.52, 0.32, 0.28, 0.44) ? 1 : 0;
  const strokes = [
    d(0.28, 0.16, 0.28, 0.84),
    head,
    d(0.64, 0.4, 0.54, 0.6),
    d(0.62, 0.44, 0.8, 0.36),
    d(0.62, 0.46, 0.46, 0.54),
    d(0.54, 0.6, 0.74, 0.84),
    d(0.54, 0.6, 0.38, 0.82),
  ];
  const radii = [
    S * 0.018,
    S * 0.058,
    S * 0.026,
    S * 0.02,
    S * 0.02,
    S * 0.022,
    S * 0.022,
  ];
  let coverInk = 0;
  const aa = 1.15;
  for (let i = 0; i < strokes.length; i++) {
    const dist = strokes[i];
    const r = radii[i];
    const c = dist <= r - aa ? 1 : dist >= r + aa ? 0 : (r + aa - dist) / (2 * aa);
    if (c > coverInk) coverInk = c;
  }
  if (coverFlag && coverInk < 1) {
    const base = mix(bg, flag, coverFlag);
    return coverInk ? mix(base, ink, coverInk) : base;
  }
  if (coverInk) return mix(bg, ink, coverInk);
  return bg;
}

const dir = join(ROOT, 'icons');
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'icon-180.png'), png(180, 180, (x, y, w, h) => pixel(x, y, w, false)));
writeFileSync(join(dir, 'icon-512.png'), png(512, 512, (x, y, w, h) => pixel(x, y, w, false)));
writeFileSync(join(dir, 'icon-maskable-512.png'), png(512, 512, (x, y, w, h) => pixel(x, y, w, true)));
console.log('icons written');
