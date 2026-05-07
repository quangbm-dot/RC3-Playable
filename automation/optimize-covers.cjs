#!/usr/bin/env node
'use strict';

// Resizes + re-compresses cover JPG files in src/assets/cover so they fit
// inside a 5 MB inlined playable bundle. Each original is backed up alongside
// as `<slug>.original.jpg` (only on first run — won't re-backup if the
// .original.jpg already exists, so re-running is idempotent).
//
// Usage:
//   node automation/optimize-covers.cjs           # default targets all 5 hot slugs
//   node automation/optimize-covers.cjs slug-1 slug-2  # only those slugs

const path = require('node:path');
const fs = require('node:fs');
const sharp = require('sharp');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const COVER_DIR = path.join(PROJECT_ROOT, 'src', 'assets', 'cover');

// Stays under 5 MB once base64-inlined into the HTML bundle. 600 px is plenty
// for the 200-300 px display target (factor 2 retina).
const MAX_WIDTH = 600;
const QUALITY = 78;

const DEFAULT_SLUGS = [
  'what-the-cord-knew',
  'the-heir-they-discarded',
  'the-cursed-blood',
  'blood-deep',
  'made-to-match',
  'the-seventh-time',
];

function fmtBytes(n) {
  if (n > 1024 * 1024) return (n / (1024 * 1024)).toFixed(2) + ' MB';
  if (n > 1024) return (n / 1024).toFixed(1) + ' KB';
  return n + ' B';
}

async function optimizeOne(slug) {
  const src = path.join(COVER_DIR, `${slug}.jpg`);
  const backup = path.join(COVER_DIR, `${slug}.original.jpg`);

  if (!fs.existsSync(src)) {
    console.warn(`  [skip] ${slug}.jpg not found`);
    return null;
  }

  // Backup original on first run only
  if (!fs.existsSync(backup)) {
    fs.copyFileSync(src, backup);
  }

  const beforeBytes = fs.statSync(backup).size;

  // Read from the BACKUP so re-runs always start from the highest-quality
  // source rather than re-compressing an already-compressed file.
  const buf = await sharp(backup)
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .jpeg({ quality: QUALITY, mozjpeg: true })
    .toBuffer();

  fs.writeFileSync(src, buf);
  const afterBytes = fs.statSync(src).size;
  const saved = beforeBytes - afterBytes;
  const pct = ((saved / beforeBytes) * 100).toFixed(1);

  console.log(
    `  ${slug.padEnd(28)} ${fmtBytes(beforeBytes).padStart(10)} → ${fmtBytes(afterBytes).padStart(10)}  (-${pct}%)`,
  );

  return { slug, beforeBytes, afterBytes };
}

async function main() {
  const argv = process.argv.slice(2);
  const slugs = argv.length > 0 ? argv : DEFAULT_SLUGS;

  console.log(`Optimizing ${slugs.length} cover(s) → max ${MAX_WIDTH}px wide, JPG q${QUALITY} (mozjpeg)\n`);

  const results = [];
  for (const slug of slugs) {
    const r = await optimizeOne(slug);
    if (r) results.push(r);
  }

  const totalBefore = results.reduce((s, r) => s + r.beforeBytes, 0);
  const totalAfter = results.reduce((s, r) => s + r.afterBytes, 0);
  const totalSaved = totalBefore - totalAfter;
  console.log(
    `\nTotal: ${fmtBytes(totalBefore)} → ${fmtBytes(totalAfter)}  (saved ${fmtBytes(totalSaved)})`,
  );
  console.log(`Originals backed up to *.original.jpg in ${COVER_DIR}`);
}

main().catch((err) => {
  console.error(err.stack || err.message);
  process.exit(1);
});
