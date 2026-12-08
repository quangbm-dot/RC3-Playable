#!/usr/bin/env node
'use strict';

/**
 * Builds the interactive playable for every (chapter format x type) and splits the output by ad network:
 *   build/<out>/<network>/<name>.html          (default out = "81")
 *
 *   formats : 3 (named Hook3Chapters) and 5 chapters (first chapters only + their interactive nodes)
 *   types   : A, B, C, D
 *   networks: one inline file per network (build-inline.cjs <network>); vite is built once per type.
 *
 * For each combination: prepare-interactive (per format) -> setPlayableType -> npm run build (once)
 *                       -> build-inline.cjs <network> for every network -> move into build/<out>/<network>/
 *
 * Usage:
 *   node automation/build-interactive.cjs [--out 81] [--tag "interactive-format 1"] [--version RC3_Playable_V81]
 *                                         [--types A,B,C,D] [--formats 3,5] [--slug the-cursed-blood]
 *                                         [--networks applovin,unity,google,ironsource,mindwork,tiktok,mintegral,facebook]
 *                                         [--box-images on|off]   (default off = no header image in any interactive box)
 */

const path = require('node:path');
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');
const { setPlayableType } = require('./lib/io.cjs');
const { writeZip } = require('./lib/zip.cjs');

const CONFIGS_FILE = path.resolve(__dirname, '..', 'src', 'data', 'configs.ts');

/** Sets CONFIGS.Interactive.showBoxImages in src/data/configs.ts (build-time switch). */
function setBoxImages(on) {
    const raw = fs.readFileSync(CONFIGS_FILE, 'utf8');
    const next = raw.replace(/showBoxImages:\s*(true|false)/, `showBoxImages: ${on ? 'true' : 'false'}`);
    if (next === raw && !/showBoxImages:/.test(raw)) throw new Error('CONFIGS.Interactive.showBoxImages not found in configs.ts');
    fs.writeFileSync(CONFIGS_FILE, next, 'utf8');
}

const PROJECT_ROOT = path.resolve(__dirname, '..');
const BUILD_DIR = path.join(PROJECT_ROOT, 'build');

const DEFAULT_NETWORKS = 'applovin,unity,google,ironsource,mindwork,tiktok,mintegral,facebook';
// Networks that take a .zip with index.html at the root (not a bare .html). TikTok also needs config.json.
const DEFAULT_ZIP_NETWORKS = 'google,mintegral,tiktok,facebook,mindwork';
const TIKTOK_CONFIG = { playable_orientation: 0 };

function arg(name, fallback) {
    const i = process.argv.indexOf(`--${name}`);
    return i !== -1 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

function run(cmd, args, label) {
    const r = spawnSync(cmd, args, { cwd: PROJECT_ROOT, shell: true, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
    if (r.status !== 0) {
        const tail = `${r.stderr || ''}${r.stdout || ''}`.slice(-800);
        throw new Error(`${label} failed (exit ${r.status}): ${tail}`);
    }
    return r;
}

async function main() {
    // folder name under build/: `--out V82` (a bare number like `82` becomes `V82`)
    const outRaw = arg('out', 'V81');
    const out = /^\d+$/.test(outRaw) ? `V${outRaw}` : outRaw;
    const tag = arg('tag', 'interactive-format 1');
    const version = arg('version', 'RC3_Playable_V81');
    const slug = arg('slug', 'the-cursed-blood');
    const types = arg('types', 'A,B,C,D').split(',');
    const formats = arg('formats', '3,5').split(',').map((n) => parseInt(n, 10));
    const networks = arg('networks', DEFAULT_NETWORKS).split(',').map((n) => n.trim()).filter(Boolean);

    const boxImages = arg('box-images', 'off') === 'on';
    const zipNetworks = new Set(arg('zip-networks', DEFAULT_ZIP_NETWORKS).split(',').map((n) => n.trim()).filter(Boolean));
    const outRoot = path.join(BUILD_DIR, out);
    fs.mkdirSync(outRoot, { recursive: true });

    const produced = [];
    // File numbers stay canonical (format x all types) even when only some types are built:
    // Hook3: 01-04 (A-D), 5 chapters: 05-08 (A-D), Type L: 09 / 10.
    const ALL_TYPES = ['A', 'B', 'C', 'D'];
    const ALL_FORMATS = [3, 5];
    for (const chapters of formats) {
        run('node', [`"${path.join(__dirname, 'prepare-interactive.cjs')}"`, '--chapters', String(chapters), '--slug', slug], 'prepare-interactive');

        for (const type of types) {
            // Type L (header banner) is its own set: 01 (Hook3) / 02 (5 chapters) and tag "interactive-format L".
            const nn = type === 'L'
                ? String(ALL_FORMATS.indexOf(chapters) + 1).padStart(2, '0')
                : String(ALL_FORMATS.indexOf(chapters) * ALL_TYPES.length + ALL_TYPES.indexOf(type) + 1).padStart(2, '0');
            const fmtTag = type === 'L' ? tag.replace(/\s*1$/, ' L') : tag;
            // 3 chapters = the hook format (naming convention: Hook3Chapters / 5Chapters)
            const label = chapters === 3 ? 'Hook3Chapters' : `${chapters}Chapters`;
            const noImg = boxImages ? 'BoxImg_' : '';
            const name = `${version}_${nn}_Type${type}_${label}_${fmtTag}_${noImg}${slug} QuangBMQuangBM`;
            console.log(`\n=== ${name}`);

            await setPlayableType({ projectRoot: PROJECT_ROOT, type });
            setBoxImages(boxImages);
            run('npm', ['run', 'build'], 'npm run build'); // vite build once for this type/format

            for (const network of networks) {
                run('node', ['build-inline.cjs', network], `build-inline ${network}`);
                const src = path.join(BUILD_DIR, `index_${network}.html`);
                const destDir = path.join(outRoot, network);
                fs.mkdirSync(destDir, { recursive: true });
                if (zipNetworks.has(network)) {
                    // .zip with index.html at the root (+ config.json for TikTok); no bare .html next to it
                    const dest = path.join(destDir, `${name}.zip`);
                    const entries = [{ name: 'index.html', data: fs.readFileSync(src) }];
                    if (network === 'tiktok') entries.push({ name: 'config.json', data: JSON.stringify(TIKTOK_CONFIG) });
                    writeZip(dest, entries);
                    fs.unlinkSync(src);
                    produced.push(dest);
                } else {
                    const dest = path.join(destDir, `${name}.html`);
                    fs.renameSync(src, dest);
                    produced.push(dest);
                }
            }
            console.log(`    -> ${networks.length} networks: ${networks.join(', ')}`);
        }
    }

    setBoxImages(false); // leave the source default (no header images)
    console.log(`\nDone: ${produced.length} files in ${outRoot}`);
    for (const network of networks) {
        const n = produced.filter((p) => p.includes(`${path.sep}${network}${path.sep}`)).length;
        console.log(` - ${network}: ${n} files`);
    }
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
