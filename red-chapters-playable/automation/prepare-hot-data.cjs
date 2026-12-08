#!/usr/bin/env node
'use strict';

// Generates src/data/hotSearchData.ts from a CSV that contains:
//   - One row with type=E whose `slug` is the initial cover and whose
//     `contenteachchapterx` is a comma-separated list of slugs to rotate.
//   - One or more rows with type=F containing actual story content
//     (slug, title, contenteachchapterx = full chapters text).
//
// For each referenced slug, we import the cover image, preferring
// `<slug>.jpg` if it exists, falling back to `<slug>-cover.png`.

const path = require('node:path');
const fs = require('node:fs');
const { readCsvRows } = require('./lib/read-csv.cjs');
const { parseChapters, escapeTemplateLiteral } = require('./lib/helpers.cjs');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const ASSET_DIR = path.join(PROJECT_ROOT, 'src', 'assets', 'cover');
const OUT_FILE = path.join(PROJECT_ROOT, 'src', 'data', 'hotSearchData.ts');

function parseArgv(argv) {
  const out = {};
  for (let i = 2; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--csv') out.csv = argv[++i];
  }
  return out;
}

function slugToTitle(slug) {
  return slug
    .split('-')
    .filter(Boolean)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase())
    .join(' ');
}

function slugToVar(slug, suffix) {
  const camel = slug
    .split('-')
    .filter(Boolean)
    .map((p, i) => (i === 0 ? p.toLowerCase() : p.charAt(0).toUpperCase() + p.slice(1).toLowerCase()))
    .join('');
  return `${camel}${suffix || ''}`;
}

function resolveCoverImport(slug) {
  const jpg = path.join(ASSET_DIR, `${slug}.jpg`);
  const png = path.join(ASSET_DIR, `${slug}-cover.png`);
  if (fs.existsSync(jpg)) return { rel: `../assets/cover/${slug}.jpg` };
  if (fs.existsSync(png)) return { rel: `../assets/cover/${slug}-cover.png` };
  return null;
}

async function main() {
  const { csv } = parseArgv(process.argv);
  require('dotenv').config({ path: path.join(__dirname, '.env') });
  const csvPath = csv || process.env.HOT_CSV_PATH || process.env.CSV_PATH;
  if (!csvPath) {
    console.error('CSV path required: pass --csv or set HOT_CSV_PATH/CSV_PATH in automation/.env');
    process.exit(1);
  }

  const rows = await readCsvRows(csvPath);

  // Find the type=E config row (use the LAST one if multiple exist).
  // If no E row exists, fall back to using all type=F slugs as the E pool —
  // first F slug becomes the E initial. This lets the CSV omit the dedicated
  // E config row when E and F should share the same set of slugs.
  const eRows = rows.filter((r) => r.type === 'E' && r.slug);
  let eConfig;
  let ePoolSlugs;
  if (eRows.length > 0) {
    eConfig = eRows[eRows.length - 1];
    ePoolSlugs = String(eConfig.contenteachchapterx || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (ePoolSlugs.length === 0) {
      console.error('type=E config row has empty contenteachchapterx');
      process.exit(1);
    }
  } else {
    const fSlugsInOrder = [];
    const seen = new Set();
    for (const r of rows) {
      if (r.type === 'F' && r.slug && !seen.has(r.slug)) {
        fSlugsInOrder.push(r.slug);
        seen.add(r.slug);
      }
    }
    if (fSlugsInOrder.length === 0) {
      console.error('No type=E config row AND no type=F rows — nothing to build');
      process.exit(1);
    }
    eConfig = { slug: fSlugsInOrder[0] };
    ePoolSlugs = fSlugsInOrder;
    console.log(`No type=E row — falling back to ${ePoolSlugs.length} F slug(s) as E pool [initial=${eConfig.slug}]`);
  }

  // Find type=F story rows (one per unique slug, first occurrence wins)
  const fStoriesBySlug = new Map();
  for (const row of rows) {
    if (row.type !== 'F' || !row.slug) continue;
    if (fStoriesBySlug.has(row.slug)) continue;
    const { headers, bodies } = parseChapters(row.contenteachchapterx, row.contenteachchaptery);
    if (headers.length === 0) continue;
    fStoriesBySlug.set(row.slug, {
      slug: row.slug,
      title: row.title || slugToTitle(row.slug),
      headers,
      bodies,
    });
  }

  // Build the unified list of slugs we need to import covers for
  const slugsForImport = new Set();
  ePoolSlugs.forEach((s) => slugsForImport.add(s));
  fStoriesBySlug.forEach((_, slug) => slugsForImport.add(slug));

  const coverImports = [];
  const coverVarBySlug = new Map();
  const missingAssets = [];
  for (const slug of slugsForImport) {
    const resolved = resolveCoverImport(slug);
    if (!resolved) {
      missingAssets.push(slug);
      continue;
    }
    const varName = slugToVar(slug, 'Cover');
    coverVarBySlug.set(slug, varName);
    coverImports.push(`import ${varName} from '${resolved.rel}';`);
  }

  if (missingAssets.length) {
    console.warn('Missing covers (skipped):', missingAssets.join(', '));
  }

  // ---- Format E config literal ----
  const initialSlug = eConfig.slug;
  if (!coverVarBySlug.has(initialSlug)) {
    console.warn(`Initial slug "${initialSlug}" has no cover; falling back to first slug with a cover.`);
  }
  const usableEPool = ePoolSlugs.filter((s) => coverVarBySlug.has(s));
  if (usableEPool.length === 0) {
    console.error('No usable covers in E pool — aborting');
    process.exit(1);
  }
  const eEntries = usableEPool
    .map(
      (slug) =>
        `  { slug: ${JSON.stringify(slug)}, title: ${JSON.stringify(slugToTitle(slug))}, src: ${coverVarBySlug.get(slug)} },`,
    )
    .join('\n');
  const safeInitialSlug = coverVarBySlug.has(initialSlug) ? initialSlug : usableEPool[0];

  // ---- Format F stories literal ----
  // Order: prefer the order in E pool, then any extra type=F slugs not already listed
  const orderedFSlugs = [];
  for (const s of ePoolSlugs) if (fStoriesBySlug.has(s) && coverVarBySlug.has(s)) orderedFSlugs.push(s);
  for (const s of fStoriesBySlug.keys())
    if (!orderedFSlugs.includes(s) && coverVarBySlug.has(s)) orderedFSlugs.push(s);

  const fEntries = orderedFSlugs
    .map((slug) => {
      const story = fStoriesBySlug.get(slug);
      const headerLits = story.headers.map((h) => JSON.stringify(h)).join(', ');
      const bodyLits = story.bodies
        .map((b) => '      `' + escapeTemplateLiteral(b) + '`')
        .join(',\n');
      return `  {
    slug: ${JSON.stringify(slug)},
    title: ${JSON.stringify(story.title)},
    src: ${coverVarBySlug.get(slug)},
    chapters: [
${story.headers.map((h, i) => `      { header: ${JSON.stringify(h)}, body: ${JSON.stringify(story.bodies[i] || '')} }`).join(',\n')}
    ],
  }`;
      // (bodyLits unused — kept here in case we want to switch to template literals later)
      void bodyLits;
    })
    .join(',\n');

  const out = `// AUTO-GENERATED by automation/prepare-hot-data.cjs. Do not edit by hand.
// Re-run \`node automation/prepare-hot-data.cjs --csv <path>\` to regenerate.

${coverImports.join('\n')}

export interface HotCover {
  slug: string;
  title: string;
  src: string;
}

export interface HotStoryChapter {
  header: string;
  body: string;
}

export interface HotStory extends HotCover {
  chapters: HotStoryChapter[];
}

export const HOT_E_INITIAL_SLUG: string = ${JSON.stringify(safeInitialSlug)};

export const HOT_E_POOL: HotCover[] = [
${eEntries}
];

export const HOT_F_STORIES: HotStory[] = [
${fEntries}
];
`;

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, out, 'utf8');

  console.log(`Wrote ${OUT_FILE}`);
  console.log(`E pool: ${usableEPool.length} cover(s) [initial=${safeInitialSlug}]`);
  console.log(`F stories: ${orderedFSlugs.length}`);
}

main().catch((err) => {
  console.error(err.stack || err.message);
  process.exit(1);
});
