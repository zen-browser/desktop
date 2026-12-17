#!/usr/bin/env node
// Regenerates the ZMN app icons in configs/branding/{release,twilight} from
// the SVG sources in scripts/zmn-branding/.
//
//   node scripts/zmn-make-branding.mjs
//
// Needs sharp, which `npm install` already brings in through surfer. The
// output is committed, because surfer only rebuilds firefox.icns on macOS and
// the CI build runs on Linux.

import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const sharp = require('sharp');

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// Not under configs/branding/, where surfer treats every folder as a brand.
const src = join(root, 'scripts', 'zmn-branding');
const icon = readFileSync(join(src, 'icon.svg'));
const iconSmall = readFileSync(join(src, 'icon-small.svg'));
const wordmark = readFileSync(join(src, 'wordmark.svg'));

// Small sizes use the heavier, full-bleed drawing so the lines stay visible.
const svgFor = (size) => (size <= 64 ? iconSmall : icon);

async function png(size) {
  return sharp(svgFor(size), { density: Math.max(72, (72 * size) / 1024) * 4 })
    .resize(size, size)
    .png()
    .toBuffer();
}

// ICNS is a list of (type, length, PNG data) records.
function icns(entries) {
  const chunks = entries.map(([type, data]) => {
    const head = Buffer.alloc(8);
    head.write(type, 0, 'ascii');
    head.writeUInt32BE(data.length + 8, 4);
    return Buffer.concat([head, data]);
  });
  const body = Buffer.concat(chunks);
  const head = Buffer.alloc(8);
  head.write('icns', 0, 'ascii');
  head.writeUInt32BE(body.length + 8, 4);
  return Buffer.concat([head, body]);
}

// ICO with PNG-compressed images (Windows Vista and later).
function ico(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + 16 * images.length;
  const dir = images.map(([size, data]) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    return e;
  });
  return Buffer.concat([header, ...dir, ...images.map(([, d]) => d)]);
}

const sizes = [16, 22, 24, 32, 48, 64, 128, 256, 512, 1024];
const pngs = Object.fromEntries(await Promise.all(sizes.map(async (s) => [s, await png(s)])));

const icnsData = icns([
  ['icp4', pngs[16]],
  ['icp5', pngs[32]],
  ['icp6', pngs[64]],
  ['ic07', pngs[128]],
  ['ic08', pngs[256]],
  ['ic09', pngs[512]],
  ['ic10', pngs[1024]],
  ['ic11', pngs[32]],
  ['ic12', pngs[64]],
  ['ic13', pngs[256]],
  ['ic14', pngs[512]],
]);
const icoData = ico([16, 24, 32, 48, 64, 256].map((s) => [s, pngs[s]]));

for (const brand of ['release', 'twilight']) {
  const out = join(root, 'configs', 'branding', brand);
  for (const s of [16, 22, 24, 32, 48, 64, 128, 256, 512, 1024]) {
    writeFileSync(join(out, `logo${s}.png`), pngs[s]);
  }
  writeFileSync(join(out, 'logo.png'), pngs[1024]);
  writeFileSync(join(out, 'logo-mac.png'), pngs[1024]);
  writeFileSync(join(out, 'firefox.icns'), icnsData);
  writeFileSync(join(out, 'firefox.ico'), icoData);
  writeFileSync(join(out, 'firefox64.ico'), icoData);

  const content = join(out, 'content');
  for (const name of ['about-logo', 'about-logo-private']) {
    writeFileSync(join(content, `${name}.svg`), icon);
  }
  writeFileSync(join(content, 'about-logo.png'), pngs[512]);
  writeFileSync(join(content, 'about-logo@2x.png'), pngs[1024]);
  writeFileSync(join(content, 'about-logo-private.png'), await png(192));
  writeFileSync(join(content, 'about-logo-private@2x.png'), await png(384));
  writeFileSync(join(content, 'about-wordmark.svg'), wordmark);
  writeFileSync(join(content, 'firefox-wordmark.svg'), wordmark);
  console.log(`Wrote ZMN icons to configs/branding/${brand}`);
}
