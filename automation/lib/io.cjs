'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');

const IMAGE_SUFFIXES = ['-cover.png', '-baner.png', '-text.png'];

async function validateAssets({ projectRoot, slug, type }) {
    const dir = path.join(projectRoot, 'src', 'assets', 'cover');
    const required = [...IMAGE_SUFFIXES];
    if (type === 'D') required.push('-custom.png');
    const missing = [];
    for (const suffix of required) {
        const file = path.join(dir, `${slug}${suffix}`);
        try {
            await fs.access(file);
        } catch {
            missing.push(path.relative(projectRoot, file));
        }
    }
    if (missing.length) {
        throw new Error(`Missing asset(s): ${missing.join(', ')}`);
    }
}

async function hasCustomAsset({ projectRoot, slug }) {
    const file = path.join(projectRoot, 'src', 'assets', 'cover', `${slug}-custom.png`);
    try { await fs.access(file); return true; } catch { return false; }
}

async function writeDataTs({ projectRoot, content }) {
    const file = path.join(projectRoot, 'src', 'data', 'data.ts');
    await fs.writeFile(file, content, 'utf8');
    return file;
}

async function renameBuildOutput({ projectRoot, name }) {
    const buildDir = path.join(projectRoot, 'build');
    const src = path.join(buildDir, 'index_unity.html');
    const dest = path.join(buildDir, `${name}.html`);
    await fs.rename(src, dest);
    return dest;
}

async function setPlayableType({ projectRoot, type }) {
    if (!['A', 'B', 'C', 'D', 'G', 'H'].includes(type)) {
        throw new Error(`Invalid playable type: ${type}`);
    }
    const file = path.join(projectRoot, 'src', 'data', 'configs.ts');
    const src = await fs.readFile(file, 'utf8');
    const re = /playableType:\s*'[A-H]'\s+as\s+'A'\s*\|\s*'B'\s*\|\s*'C'\s*\|\s*'D'\s*\|\s*'E'\s*\|\s*'F'\s*\|\s*'G'\s*\|\s*'H'/;
    if (!re.test(src)) {
        throw new Error(
            `Could not find playableType line in configs.ts. Make sure the file still contains a line matching /playableType: 'X' as 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H'/.`,
        );
    }
    const replaced = src.replace(re, `playableType: '${type}' as 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H'`);
    if (replaced !== src) {
        await fs.writeFile(file, replaced, 'utf8');
    }
}

module.exports = { validateAssets, hasCustomAsset, writeDataTs, renameBuildOutput, setPlayableType };
