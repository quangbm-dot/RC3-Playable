#!/usr/bin/env node
'use strict';

const path = require('node:path');
const fs = require('node:fs');
const { readCsvRows } = require('./lib/read-csv.cjs');
const { parseChapters } = require('./lib/helpers.cjs');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const ASSET_DIR = path.join(PROJECT_ROOT, 'src', 'assets', 'cover');
const OUT_FILE = path.join(PROJECT_ROOT, 'src', 'data', 'devStories.ts');

function parseArgv(argv) {
    const out = {};
    for (let i = 2; i < argv.length; i++) {
        const arg = argv[i];
        if (arg === '--csv') out.csv = argv[++i];
    }
    return out;
}

function escapeTemplateLiteral(str) {
    return String(str)
        .replace(/\\/g, '\\\\')
        .replace(/`/g, '\\`')
        .replace(/\$\{/g, '\\${');
}

function haveAllAssets(slug) {
    return ['-cover.png', '-baner.png', '-text.png'].every((suffix) =>
        fs.existsSync(path.join(ASSET_DIR, `${slug}${suffix}`))
    );
}

function hasCustomAsset(slug) {
    return fs.existsSync(path.join(ASSET_DIR, `${slug}-custom.png`));
}

function importAlias(prefix, index) {
    return `${prefix}_${index}`;
}

async function main() {
    const { csv } = parseArgv(process.argv);
    require('dotenv').config({ path: path.join(__dirname, '.env') });
    const csvPath = csv || process.env.CSV_PATH;
    if (!csvPath) {
        console.error('CSV path required: pass --csv or set CSV_PATH in automation/.env');
        process.exit(1);
    }

    const rows = await readCsvRows(csvPath);

    const imports = [
        `import type { Story } from '../types';`,
    ];
    // ribbonImg is only used inside the story literals — only import when at
    // least one A-D story actually got generated, otherwise tsc fails with
    // TS6133 (declared but never read).
    let ribbonImported = false;
    const storyLiterals = [];
    const metaLiterals = [];
    const skipped = [];

    let idx = 0;
    for (const row of rows) {
        if (!row.slug) continue;
        if (!['A', 'B', 'C', 'D', 'G', 'H', 'I', 'K'].includes(row.type)) {
            skipped.push({ row, reason: `unknown type ${row.type}` });
            continue;
        }
        const { headers, bodies } = parseChapters(row.contenteachchapterx, row.contenteachchaptery);
        if (headers.length === 0) {
            skipped.push({ row, reason: 'no chapters' });
            continue;
        }
        if (!haveAllAssets(row.slug)) {
            skipped.push({ row, reason: 'missing asset(s)' });
            continue;
        }

        if (!ribbonImported) {
            imports.push(`import ribbonImg from '../assets/assest_v11/ribbon_1.png';`);
            ribbonImported = true;
        }

        const coverAlias = importAlias('cover', idx);
        const bannerAlias = importAlias('banner', idx);
        const textAlias = importAlias('text', idx);
        const customAlias = importAlias('custom', idx);

        // Type I và K dùng ảnh standalone `<slug>.jpg` thay cho `<slug>-cover.png`
        // (fallback về cover.png nếu chưa có file jpg). Các type khác giữ nguyên png.
        const useJpgCover =
            ['I', 'K'].includes(row.type) &&
            fs.existsSync(path.join(ASSET_DIR, `${row.slug}.jpg`));
        const coverFile = useJpgCover ? `${row.slug}.jpg` : `${row.slug}-cover.png`;
        imports.push(`import ${coverAlias} from '../assets/cover/${coverFile}';`);
        imports.push(`import ${bannerAlias} from '../assets/cover/${row.slug}-baner.png';`);
        imports.push(`import ${textAlias} from '../assets/cover/${row.slug}-text.png';`);

        const hasCustom = hasCustomAsset(row.slug);
        if (hasCustom) {
            imports.push(`import ${customAlias} from '../assets/cover/${row.slug}-custom.png';`);
        }

        const safeBlurb = escapeTemplateLiteral(row.blurb || '');
        const safeTitle = escapeTemplateLiteral(row.title || '');
        const safeCode = escapeTemplateLiteral((row.code || '').trim());
        const chapterLiterals = bodies
            .map((b) => '            `' + escapeTemplateLiteral(b) + '`')
            .join(',\n');
        const storyDataInApp = headers
            .map((_, i) => JSON.stringify(`${row.slug}:${i + 1}`))
            .join(', ');
        const headerLiteral = headers.map((h) => JSON.stringify(h)).join(', ');
        const displayName = row.name || row.slug;

        storyLiterals.push(`    {
        id: '${idx}',
        name: ${JSON.stringify(displayName)},
        image: ${coverAlias},${hasCustom ? `\n        customImage: ${customAlias},` : ''}
        titleImage: ${bannerAlias},
        storyTitle: ${textAlias},
        ribbon: ribbonImg,
        chapter1: '',
        title: \`${safeTitle}\`,
        code: \`${safeCode}\`,
        blurb: \`${safeBlurb}\`,
        chapterHeaders: [${headerLiteral}],
        contentEachChapter: [
${chapterLiterals}
        ],
        storyDataInApp: [${storyDataInApp}],
    }`);

        metaLiterals.push(
            `    { type: '${row.type}', slug: '${row.slug}', rowName: ${JSON.stringify(row.name || '')} }`,
        );
        idx += 1;
    }

    const content = `// AUTO-GENERATED by automation/prepare-dev.cjs. Do not edit by hand.
// Re-run \`npm run dev:preview\` or \`node automation/prepare-dev.cjs\` to regenerate.
${imports.join('\n')}

export interface DevStoryMeta { type: 'A' | 'B' | 'C' | 'D' | 'G' | 'H' | 'I' | 'K'; slug: string; rowName: string; }

export const devStories: Story[] = [
${storyLiterals.join(',\n')}
];

export const devStoriesMeta: DevStoryMeta[] = [
${metaLiterals.join(',\n')}
];
`;

    fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
    fs.writeFileSync(OUT_FILE, content, 'utf8');

    console.log(`Wrote ${OUT_FILE}`);
    console.log(`Stories: ${idx}`);
    if (skipped.length) {
        console.log(`Skipped: ${skipped.length}`);
        for (const s of skipped) {
            console.log(`  - ${s.row.slug || '(no slug)'} (${s.row.type || '-'}): ${s.reason}`);
        }
    }
}

main().catch((err) => {
    console.error(err.stack || err.message);
    process.exit(1);
});
