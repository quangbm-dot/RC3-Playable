#!/usr/bin/env node
'use strict';

const path = require('node:path');
const fs = require('node:fs');
const { readCsvRows } = require('./lib/read-csv.cjs');
const { parseChapters } = require('./lib/helpers.cjs');
const { generateDataTs } = require('./lib/generate-data-ts.cjs');
const {
    validateAssets,
    hasCustomAsset,
    writeDataTs,
    renameBuildOutput,
    setPlayableType,
} = require('./lib/io.cjs');
const { runBuild } = require('./lib/run-build.cjs');

const PROJECT_ROOT = path.resolve(__dirname, '..');

const ALLOWED_TYPES = ['A', 'B', 'C', 'D', 'G', 'H', 'I', 'K'];

function selectRows(rows, { type, slug }) {
    return rows.filter((r) => {
        if (!ALLOWED_TYPES.includes(r.type)) return false;
        if (type && r.type !== type) return false;
        if (slug && r.slug !== slug) return false;
        return true;
    });
}

async function processRow({ row, onLog }) {
    const { headers, bodies } = parseChapters(row.contenteachchapterx, row.contenteachchaptery);
    if (headers.length === 0) {
        throw new Error('Both chapter columns are empty');
    }
    await validateAssets({ projectRoot: PROJECT_ROOT, slug: row.slug, type: row.type });
    await setPlayableType({ projectRoot: PROJECT_ROOT, type: row.type });
    const hasCustomImage = await hasCustomAsset({ projectRoot: PROJECT_ROOT, slug: row.slug });
    // Type I và K dùng ảnh standalone `<slug>.jpg` thay cho `<slug>-cover.png`
    // (fallback về cover.png nếu chưa có file jpg). Các type khác giữ nguyên png.
    const jpgPath = path.join(PROJECT_ROOT, 'src', 'assets', 'cover', `${row.slug}.jpg`);
    const coverFile =
        ['I', 'K'].includes(row.type) && fs.existsSync(jpgPath) ? `${row.slug}.jpg` : '';
    const content = generateDataTs({
        slug: row.slug,
        blurb: row.blurb || '',
        headers,
        bodies,
        hasCustomImage,
        title: row.title || '',
        code: row.code || '',
        coverFile,
    });
    await writeDataTs({ projectRoot: PROJECT_ROOT, content });
    await runBuild({ projectRoot: PROJECT_ROOT, onLog });
    const outputPath = await renameBuildOutput({ projectRoot: PROJECT_ROOT, name: row.name });
    return outputPath;
}

async function runAutomation({ type = null, slug = null, csvPath, onProgress = () => {} }) {
    if (type !== null && !ALLOWED_TYPES.includes(type)) {
        throw new Error(`Invalid type: ${type} (expected ${ALLOWED_TYPES.join(', ')}, or null for all)`);
    }
    const rows = await readCsvRows(csvPath);
    const selected = selectRows(rows, { type, slug });
    const built = [];
    const skipped = [];

    onProgress({ type: 'start', total: selected.length });

    for (let i = 0; i < selected.length; i++) {
        const row = selected[i];
        onProgress({ type: 'row-start', index: i, total: selected.length, row });
        try {
            const outputPath = await processRow({
                row,
                onLog: (chunk) => onProgress({ type: 'log', chunk }),
            });
            built.push({ row, outputPath });
            onProgress({ type: 'row-success', index: i, total: selected.length, row, outputPath });
        } catch (err) {
            skipped.push({ row, reason: err.message });
            onProgress({ type: 'row-error', index: i, total: selected.length, row, error: err.message });
        }
    }

    onProgress({ type: 'done', built, skipped });
    return { built, skipped };
}

function parseArgv(argv) {
    const out = {};
    for (let i = 2; i < argv.length; i++) {
        const arg = argv[i];
        if (arg === '--type') out.type = argv[++i];
        else if (arg === '--slug') out.slug = argv[++i];
        else if (arg === '--csv') out.csv = argv[++i];
    }
    return out;
}

async function main() {
    const { type, slug, csv } = parseArgv(process.argv);
    require('dotenv').config({ path: path.join(__dirname, '.env') });
    const csvPath = csv || process.env.CSV_PATH;
    if (!csvPath) {
        console.error('CSV path required: pass --csv or set CSV_PATH in automation/.env');
        process.exit(1);
    }

    const normalizedType = type && type.toLowerCase() !== 'all' ? type.toUpperCase() : null;

    const result = await runAutomation({
        type: normalizedType,
        slug: slug || null,
        csvPath,
        onProgress: (evt) => {
            if (evt.type === 'start') console.log(`Starting: ${evt.total} rows`);
            else if (evt.type === 'row-start') console.log(`[${evt.index + 1}/${evt.total}] type=${evt.row.type} ${evt.row.slug} (${evt.row.name})`);
            else if (evt.type === 'row-success') console.log(`  -> OK ${evt.outputPath}`);
            else if (evt.type === 'row-error') console.log(`  -> SKIP ${evt.error}`);
            else if (evt.type === 'log') process.stdout.write(evt.chunk);
            else if (evt.type === 'done') console.log(`\nDone. built=${evt.built.length} skipped=${evt.skipped.length}`);
        },
    });

    process.exit(result.built.length > 0 ? 0 : 1);
}

module.exports = { runAutomation };

if (require.main === module) {
    main().catch((err) => {
        console.error(err.stack || err.message);
        process.exit(1);
    });
}
