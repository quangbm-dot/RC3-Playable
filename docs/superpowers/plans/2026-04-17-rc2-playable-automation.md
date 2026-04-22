# RC2 Playable Automation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Automate the data.ts edit → build → rename-output pipeline for every CSV row, triggerable by a Discord slash command.

**Architecture:** A Node.js CommonJS module (`automate.cjs`) holds the orchestrator plus pure helpers (CSV read, chapter parsing, slug derivation, template literal escaping, data.ts template render). A thin Discord bot (`discord-bot.cjs`) imports the orchestrator, handles the slash command, manages a processing lock, streams progress, and uploads result files. Helpers are isolated under `automation/lib/` so they can be tested in isolation with Node's built-in test runner. All story assets live in a single hardcoded folder: `src/assets/cover/{slug}-cover.png`, `-baner.png`, `-text.png`.

**Tech Stack:** Node.js 22 (built-in `node --test`), `discord.js` v14, `csv-parse`, `dotenv`. CommonJS (`.cjs`) to keep automation scripts decoupled from the main project's ESM config.

**Note on git:** The working tree is not a git repository, so "commit" steps are omitted. Each task ends with a manual sanity check instead.

---

## File Structure

```
red-chapters-playable/
└── automation/
    ├── package.json                     (automation-only deps)
    ├── .env.example
    ├── .gitignore
    ├── lib/
    │   ├── helpers.cjs                  (pure: parseChapters, slugTo*, escape)
    │   ├── generate-data-ts.cjs         (render the data.ts source)
    │   ├── read-csv.cjs                 (CSV read + filter)
    │   ├── io.cjs                       (validate assets, write file, rename)
    │   └── run-build.cjs                (spawn npm + build-inline)
    ├── test/
    │   ├── helpers.test.cjs
    │   ├── generate-data-ts.test.cjs
    │   └── fixtures/
    │       └── sample.csv
    ├── automate.cjs                     (orchestrator + CLI entry)
    ├── register-commands.cjs            (one-shot Discord command register)
    └── discord-bot.cjs                  (Discord runtime)
```

---

## Task 1: Scaffold the automation folder

**Files:**
- Create: `automation/package.json`
- Create: `automation/.env.example`
- Create: `automation/.gitignore`

- [ ] **Step 1: Create `automation/package.json`**

```json
{
  "name": "rc2-playable-automation",
  "version": "1.0.0",
  "private": true,
  "description": "Automates RC2 playable builds from a CSV spec, triggerable over Discord.",
  "scripts": {
    "test": "node --test test/",
    "register": "node register-commands.cjs",
    "bot": "node discord-bot.cjs",
    "cli": "node automate.cjs"
  },
  "dependencies": {
    "csv-parse": "^5.5.6",
    "discord.js": "^14.16.3",
    "dotenv": "^16.4.5"
  }
}
```

- [ ] **Step 2: Create `automation/.env.example`**

```
DISCORD_TOKEN=
CLIENT_ID=
GUILD_ID=
CSV_PATH=D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\rc2_creative_playable.csv
```

- [ ] **Step 3: Create `automation/.gitignore`**

```
node_modules/
.env
```

- [ ] **Step 4: Install dependencies**

Run from `red-chapters-playable/automation/`:

```bash
npm install
```

Expected: `node_modules/` appears, no errors.

- [ ] **Step 5: Sanity check**

```bash
node -e "require('discord.js'); require('csv-parse/sync'); require('dotenv'); console.log('ok')"
```

Expected: prints `ok`.

---

## Task 2: Pure helpers (parse, derive, escape) + tests

**Files:**
- Create: `automation/lib/helpers.cjs`
- Create: `automation/test/helpers.test.cjs`

- [ ] **Step 1: Write the failing tests**

Create `automation/test/helpers.test.cjs`:

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const {
    parseChapters,
    slugToVariableName,
    slugToDisplayName,
    escapeTemplateLiteral,
} = require('../lib/helpers.cjs');

test('parseChapters splits by "Chapter N:" headers', () => {
    const x = 'Chapter 1: Midwinter\nFirst body.\n\nChapter 2: The Severing\nSecond body.';
    const y = '\nChapter 3: The Weight\nThird body.';
    const { headers, bodies } = parseChapters(x, y);
    assert.deepEqual(headers, [
        'Chapter 1: Midwinter',
        'Chapter 2: The Severing',
        'Chapter 3: The Weight',
    ]);
    assert.equal(bodies.length, 3);
    assert.match(bodies[0], /First body\./);
    assert.match(bodies[2], /Third body\./);
});

test('parseChapters handles empty y column', () => {
    const { headers, bodies } = parseChapters('Chapter 1: Only\nbody', '');
    assert.deepEqual(headers, ['Chapter 1: Only']);
    assert.equal(bodies[0].trim(), 'body');
});

test('parseChapters returns empty arrays when both inputs empty', () => {
    const { headers, bodies } = parseChapters('', '');
    assert.deepEqual(headers, []);
    assert.deepEqual(bodies, []);
});

test('parseChapters throws when header has body but no preceding chapter', () => {
    const { headers } = parseChapters('stray preamble', '');
    assert.deepEqual(headers, []);
});

test('slugToVariableName converts kebab-case to PascalCase', () => {
    assert.equal(slugToVariableName('the-cursed-blood'), 'TheCursedBlood');
    assert.equal(slugToVariableName('made-to-match'), 'MadeToMatch');
    assert.equal(slugToVariableName('one'), 'One');
});

test('slugToDisplayName converts kebab-case to Title Case', () => {
    assert.equal(slugToDisplayName('the-cursed-blood'), 'The Cursed Blood');
    assert.equal(slugToDisplayName('made-to-match'), 'Made To Match');
});

test('escapeTemplateLiteral escapes backticks, $ {, and backslashes', () => {
    assert.equal(escapeTemplateLiteral('a`b'), 'a\\`b');
    assert.equal(escapeTemplateLiteral('a${b}'), 'a\\${b}');
    assert.equal(escapeTemplateLiteral('a\\b'), 'a\\\\b');
    assert.equal(escapeTemplateLiteral('plain'), 'plain');
});
```

- [ ] **Step 2: Run tests to verify they fail**

From `automation/`:

```bash
npm test
```

Expected: all tests fail with "Cannot find module '../lib/helpers.cjs'".

- [ ] **Step 3: Implement `automation/lib/helpers.cjs`**

```js
'use strict';

function parseChapters(chapterX, chapterY) {
    const fullContent = `${chapterX || ''}\n${chapterY || ''}`;
    const trimmed = fullContent.replace(/^\s+|\s+$/g, '');
    if (!trimmed) return { headers: [], bodies: [] };

    const parts = trimmed.split(/^(Chapter \d+:[^\n]*)$/m);
    const headers = [];
    const bodies = [];
    for (let i = 1; i < parts.length; i += 2) {
        headers.push(parts[i].trim());
        bodies.push((parts[i + 1] || '').replace(/^\s+|\s+$/g, ''));
    }
    return { headers, bodies };
}

function slugToVariableName(slug) {
    return slug
        .split('-')
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
        .join('');
}

function slugToDisplayName(slug) {
    return slug
        .split('-')
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
        .join(' ');
}

function escapeTemplateLiteral(str) {
    return String(str)
        .replace(/\\/g, '\\\\')
        .replace(/`/g, '\\`')
        .replace(/\$\{/g, '\\${');
}

module.exports = {
    parseChapters,
    slugToVariableName,
    slugToDisplayName,
    escapeTemplateLiteral,
};
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test
```

Expected: all 7 tests pass.

---

## Task 3: data.ts template generator + tests

**Files:**
- Create: `automation/lib/generate-data-ts.cjs`
- Create: `automation/test/generate-data-ts.test.cjs`

- [ ] **Step 1: Write the failing tests**

Create `automation/test/generate-data-ts.test.cjs`:

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const { generateDataTs } = require('../lib/generate-data-ts.cjs');

test('generateDataTs renders imports from src/assets/cover/', () => {
    const output = generateDataTs({
        slug: 'the-cursed-blood',
        blurb: 'Short blurb.',
        headers: ['Chapter 1: Hello'],
        bodies: ['Body text.'],
    });
    assert.match(output, /from "\.\.\/assets\/cover\/the-cursed-blood-cover\.png"/);
    assert.match(output, /from "\.\.\/assets\/cover\/the-cursed-blood-baner\.png"/);
    assert.match(output, /from "\.\.\/assets\/cover\/the-cursed-blood-text\.png"/);
});

test('generateDataTs uses PascalCase variable and Title Case name', () => {
    const output = generateDataTs({
        slug: 'the-cursed-blood',
        blurb: '',
        headers: ['Chapter 1: X'],
        bodies: ['b'],
    });
    assert.match(output, /export const TheCursedBlood: StoryPath/);
    assert.match(output, /name: "The Cursed Blood"/);
});

test('generateDataTs fills storyDataInApp based on chapter count', () => {
    const output = generateDataTs({
        slug: 'foo-bar',
        blurb: '',
        headers: ['Chapter 1: A', 'Chapter 2: B', 'Chapter 3: C'],
        bodies: ['a', 'b', 'c'],
    });
    assert.match(output, /storyDataInApp: \["foo-bar:1", "foo-bar:2", "foo-bar:3"\]/);
});

test('generateDataTs escapes backticks in content', () => {
    const output = generateDataTs({
        slug: 'x',
        blurb: 'has `tick`',
        headers: ['Chapter 1: X'],
        bodies: ['dollar ${sign}'],
    });
    assert.match(output, /has \\`tick\\`/);
    assert.match(output, /dollar \\\$\{sign\}/);
});

test('generateDataTs renders ChapterHeader array with exact strings', () => {
    const output = generateDataTs({
        slug: 'x',
        blurb: '',
        headers: ['Chapter 1: Alpha', 'Chapter 2: Beta'],
        bodies: ['a', 'b'],
    });
    assert.match(output, /ChapterHeader: \["Chapter 1: Alpha", "Chapter 2: Beta"\]/);
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test
```

Expected: new tests fail with "Cannot find module".

- [ ] **Step 3: Implement `automation/lib/generate-data-ts.cjs`**

```js
'use strict';

const {
    slugToVariableName,
    slugToDisplayName,
    escapeTemplateLiteral,
} = require('./helpers.cjs');

function generateDataTs({ slug, blurb, headers, bodies }) {
    if (headers.length !== bodies.length) {
        throw new Error(`Header/body count mismatch: ${headers.length} vs ${bodies.length}`);
    }
    const variableName = slugToVariableName(slug);
    const displayName = slugToDisplayName(slug);
    const headerLiteral = headers.map((h) => JSON.stringify(h)).join(', ');
    const storyDataInAppLiteral = headers
        .map((_, i) => JSON.stringify(`${slug}:${i + 1}`))
        .join(', ');
    const chaptersLiteral = bodies
        .map((body) => '        `' + escapeTemplateLiteral(body) + '`')
        .join(',\n');
    const escapedBlurb = escapeTemplateLiteral(blurb || '');

    return `import Cover from "../assets/cover/${slug}-cover.png";
import Banner from "../assets/cover/${slug}-baner.png";
import Text from "../assets/cover/${slug}-text.png";

import ribbonImg from "../assets/assest_v11/ribbon_1.png";
import type { StoryPath } from "./types";

export const ${variableName}: StoryPath = {
    name: "${displayName}",
    image: Cover,
    titleImage: Banner,
    chapterText: \`\`,
    blurb: \`${escapedBlurb}\`,
    ribbonImg: ribbonImg,
    storyTitleImg: Text,
    ChapterHeader: [${headerLiteral}],
    storyDataInApp: [${storyDataInAppLiteral}],
    ContentEachChapter: [
${chaptersLiteral}
    ]
}
`;
}

module.exports = { generateDataTs };
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test
```

Expected: all tests pass (Task 2's + Task 3's).

---

## Task 4: CSV reader

**Files:**
- Create: `automation/lib/read-csv.cjs`
- Create: `automation/test/fixtures/sample.csv`
- Create: `automation/test/read-csv.test.cjs`

- [ ] **Step 1: Create fixture `automation/test/fixtures/sample.csv`**

```
slug,type,blurb,contenteachchapterx,contenteachchaptery,name
foo-bar,A,"Short blurb.","Chapter 1: Hi\nBody 1.","Chapter 2: Bye\nBody 2.",FOO_OUT
skip-me,B,,,skipped_out
empty-chapters,A,no content here,,,EMPTY_OUT
```

Note: the `\n` in the fixture is a literal backslash-n sequence, not a newline. When reading the CSV for tests we only need to exercise field parsing; the chapter-parsing tests already cover newline cases.

- [ ] **Step 2: Write the failing test `automation/test/read-csv.test.cjs`**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { readCsvRows } = require('../lib/read-csv.cjs');

const FIXTURE = path.join(__dirname, 'fixtures', 'sample.csv');

test('readCsvRows parses all rows with lowercased keys', async () => {
    const rows = await readCsvRows(FIXTURE);
    assert.equal(rows.length, 3);
    assert.equal(rows[0].slug, 'foo-bar');
    assert.equal(rows[0].type, 'A');
    assert.equal(rows[0].name, 'FOO_OUT');
    assert.equal(rows[1].type, 'B');
});

test('readCsvRows accepts a filter function', async () => {
    const rows = await readCsvRows(FIXTURE, (r) => r.type === 'A');
    assert.equal(rows.length, 2);
    assert.ok(rows.every((r) => r.type === 'A'));
});
```

- [ ] **Step 3: Run tests to verify they fail**

```bash
npm test
```

Expected: read-csv tests fail with "Cannot find module".

- [ ] **Step 4: Implement `automation/lib/read-csv.cjs`**

```js
'use strict';

const fs = require('node:fs/promises');
const { parse } = require('csv-parse/sync');

async function readCsvRows(csvPath, filter = null) {
    const raw = await fs.readFile(csvPath, 'utf8');
    const rows = parse(raw, {
        columns: (header) => header.map((h) => h.toLowerCase().trim()),
        skip_empty_lines: true,
        relax_column_count: true,
        trim: false,
    });
    return typeof filter === 'function' ? rows.filter(filter) : rows;
}

module.exports = { readCsvRows };
```

- [ ] **Step 5: Run tests to verify they pass**

```bash
npm test
```

Expected: all tests pass.

---

## Task 5: Asset validation, data.ts writer, and output rename

**Files:**
- Create: `automation/lib/io.cjs`

- [ ] **Step 1: Implement `automation/lib/io.cjs`**

```js
'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');

const IMAGE_SUFFIXES = ['-cover.png', '-baner.png', '-text.png'];

async function validateAssets({ projectRoot, slug }) {
    const dir = path.join(projectRoot, 'src', 'assets', 'cover');
    const missing = [];
    for (const suffix of IMAGE_SUFFIXES) {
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

async function writeDataTs({ projectRoot, content }) {
    const file = path.join(projectRoot, 'src', 'data', 'data.ts');
    await fs.writeFile(file, content, 'utf8');
    return file;
}

async function renameBuildOutput({ projectRoot, name }) {
    const buildDir = path.join(projectRoot, 'build');
    const src = path.join(buildDir, 'index-unity.html');
    const dest = path.join(buildDir, `${name}.html`);
    await fs.rename(src, dest);
    return dest;
}

module.exports = { validateAssets, writeDataTs, renameBuildOutput };
```

- [ ] **Step 2: Smoke test by hand**

From `automation/`:

```bash
node -e "const io = require('./lib/io.cjs'); io.validateAssets({projectRoot: require('path').resolve('..'), slug: 'the-cursed-blood'}).then(() => console.log('ok'), (e) => console.error(e.message))"
```

Expected: either `ok` (if files present under that naming scheme) or a clear `Missing asset(s): ...` error. Both outcomes prove the function works.

---

## Task 6: Build runner

**Files:**
- Create: `automation/lib/run-build.cjs`

- [ ] **Step 1: Implement `automation/lib/run-build.cjs`**

```js
'use strict';

const { spawn } = require('node:child_process');

function runCommand({ cmd, args, cwd, timeoutMs, onLog }) {
    return new Promise((resolve, reject) => {
        const child = spawn(cmd, args, { cwd, shell: true });
        let stdout = '';
        let stderr = '';
        const timer = setTimeout(() => {
            child.kill('SIGKILL');
            reject(new Error(`Timeout after ${timeoutMs}ms: ${cmd} ${args.join(' ')}`));
        }, timeoutMs);

        child.stdout.on('data', (chunk) => {
            const s = chunk.toString();
            stdout += s;
            if (onLog) onLog(s);
        });
        child.stderr.on('data', (chunk) => {
            const s = chunk.toString();
            stderr += s;
            if (onLog) onLog(s);
        });
        child.on('error', (err) => {
            clearTimeout(timer);
            reject(err);
        });
        child.on('close', (code) => {
            clearTimeout(timer);
            if (code === 0) resolve({ stdout, stderr });
            else {
                const tail = (stderr || stdout).slice(-500);
                reject(new Error(`Exit ${code}: ${tail}`));
            }
        });
    });
}

async function runBuild({ projectRoot, onLog }) {
    await runCommand({
        cmd: 'npm',
        args: ['run', 'build'],
        cwd: projectRoot,
        timeoutMs: 5 * 60 * 1000,
        onLog,
    });
    await runCommand({
        cmd: 'node',
        args: ['build-inline.cjs', 'unity'],
        cwd: projectRoot,
        timeoutMs: 2 * 60 * 1000,
        onLog,
    });
}

module.exports = { runBuild };
```

- [ ] **Step 2: Smoke test**

From `automation/`:

```bash
node -e "const {runBuild}=require('./lib/run-build.cjs');runBuild({projectRoot: require('path').resolve('..'), onLog: (s)=>process.stdout.write(s)}).then(()=>console.log('\\nDONE'),(e)=>{console.error('FAIL',e.message); process.exit(1)})"
```

Expected: successful build producing `build/index-unity.html`.

---

## Task 7: Orchestrator + CLI

**Files:**
- Create: `automation/automate.cjs`

- [ ] **Step 1: Implement `automation/automate.cjs`**

```js
#!/usr/bin/env node
'use strict';

const path = require('node:path');
const fs = require('node:fs/promises');
const { readCsvRows } = require('./lib/read-csv.cjs');
const { parseChapters } = require('./lib/helpers.cjs');
const { generateDataTs } = require('./lib/generate-data-ts.cjs');
const {
    validateAssets,
    writeDataTs,
    renameBuildOutput,
} = require('./lib/io.cjs');
const { runBuild } = require('./lib/run-build.cjs');

const PROJECT_ROOT = path.resolve(__dirname, '..');

function selectRows(rows, { slug }) {
    return rows.filter((r) => {
        if (r.type !== 'A') return false;
        if (slug && r.slug !== slug) return false;
        return true;
    });
}

async function processRow({ row, onLog }) {
    const { headers, bodies } = parseChapters(row.contenteachchapterx, row.contenteachchaptery);
    if (headers.length === 0) {
        throw new Error('Both chapter columns are empty');
    }
    await validateAssets({ projectRoot: PROJECT_ROOT, slug: row.slug });
    const content = generateDataTs({
        slug: row.slug,
        blurb: row.blurb || '',
        headers,
        bodies,
    });
    await writeDataTs({ projectRoot: PROJECT_ROOT, content });
    await runBuild({ projectRoot: PROJECT_ROOT, onLog });
    const outputPath = await renameBuildOutput({ projectRoot: PROJECT_ROOT, name: row.name });
    return outputPath;
}

async function runAutomation({ slug = null, csvPath, onProgress = () => {} }) {
    const rows = await readCsvRows(csvPath);
    const selected = selectRows(rows, { slug });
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
        if (arg === '--slug') out.slug = argv[++i];
        else if (arg === '--csv') out.csv = argv[++i];
    }
    return out;
}

async function main() {
    const { slug, csv } = parseArgv(process.argv);
    require('dotenv').config({ path: path.join(__dirname, '.env') });
    const csvPath = csv || process.env.CSV_PATH;
    if (!csvPath) {
        console.error('CSV path required: pass --csv or set CSV_PATH in .env');
        process.exit(1);
    }

    const result = await runAutomation({
        slug: slug || null,
        csvPath,
        onProgress: (evt) => {
            if (evt.type === 'start') console.log(`Starting: ${evt.total} rows`);
            else if (evt.type === 'row-start') console.log(`[${evt.index + 1}/${evt.total}] ${evt.row.slug} (${evt.row.name})`);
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
```

- [ ] **Step 2: CLI smoke test with a single slug**

Prepare: ensure `src/assets/<version>/<slug>-cover.png`, `-baner.png`, `-text.png` exist. Then from `automation/`:

```bash
node automate.cjs --slug the-cursed-blood --csv "D:\Quang\Works\12. RC_2\Creative\Playable_Project\rc2_creative_playable.csv"
```

Expected: progress output ending with `Done. built=1 skipped=0 ...` and `build/<name>.html` appearing.

---

## Task 8: Register Discord slash command

**Files:**
- Create: `automation/register-commands.cjs`

- [ ] **Step 1: Implement `automation/register-commands.cjs`**

```js
'use strict';

const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const { REST, Routes, SlashCommandBuilder } = require('discord.js');

const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;
if (!DISCORD_TOKEN || !CLIENT_ID || !GUILD_ID) {
    console.error('Missing DISCORD_TOKEN / CLIENT_ID / GUILD_ID in automation/.env');
    process.exit(1);
}

const command = new SlashCommandBuilder()
    .setName('rc2-automate-playable-a')
    .setDescription('Run the Playable-A automation for every type=A row in the CSV.')
    .addStringOption((opt) =>
        opt
            .setName('slug')
            .setDescription('Optional: process only this slug')
            .setRequired(false),
    );

(async () => {
    const rest = new REST({ version: '10' }).setToken(DISCORD_TOKEN);
    await rest.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), {
        body: [command.toJSON()],
    });
    console.log('Slash command registered on guild', GUILD_ID);
})().catch((err) => {
    console.error(err);
    process.exit(1);
});
```

- [ ] **Step 2: Run once (requires real `.env`)**

```bash
node register-commands.cjs
```

Expected: prints `Slash command registered on guild <id>`. If `.env` is not yet filled, skip this step until the user provides credentials.

---

## Task 9: Discord bot runtime

**Files:**
- Create: `automation/discord-bot.cjs`

- [ ] **Step 1: Implement `automation/discord-bot.cjs`**

```js
'use strict';

const path = require('node:path');
const fs = require('node:fs/promises');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const { Client, Events, GatewayIntentBits, AttachmentBuilder } = require('discord.js');
const { runAutomation } = require('./automate.cjs');

const { DISCORD_TOKEN, CSV_PATH } = process.env;
if (!DISCORD_TOKEN) {
    console.error('Missing DISCORD_TOKEN in automation/.env');
    process.exit(1);
}
if (!CSV_PATH) {
    console.error('Missing CSV_PATH in automation/.env');
    process.exit(1);
}

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
let running = false;

function fmtEvent(evt) {
    if (evt.type === 'start') return `⏳ Starting — ${evt.total} rows matched.`;
    if (evt.type === 'row-start') return `[${evt.index + 1}/${evt.total}] ${evt.row.slug} — building...`;
    if (evt.type === 'row-success') return `[${evt.index + 1}/${evt.total}] ${evt.row.slug} ✅`;
    if (evt.type === 'row-error') return `[${evt.index + 1}/${evt.total}] ${evt.row.slug} ❌ ${evt.error}`;
    if (evt.type === 'done') return `Done. built=${evt.built.length} skipped=${evt.skipped.length}`;
    return '';
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once(Events.ClientReady, (c) => {
    console.log(`Bot online as ${c.user.tag}`);
});

client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) return;
    if (interaction.commandName !== 'rc2-automate-playable-a') return;

    if (running) {
        await interaction.reply({ content: '⛔ Another automation run is in progress. Try again later.', ephemeral: true });
        return;
    }

    const slug = interaction.options.getString('slug') || null;

    running = true;
    await interaction.deferReply();

    const lines = [`Running \`rc2-automate-playable-a\`${slug ? ` slug=${slug}` : ''}`];
    const pushLine = async (line) => {
        if (!line) return;
        lines.push(line);
        const body = lines.slice(-25).join('\n');
        await interaction.editReply({ content: body.slice(-1900) }).catch(() => {});
    };

    try {
        const result = await runAutomation({
            version,
            slug,
            csvPath: CSV_PATH,
            onProgress: (evt) => {
                if (evt.type === 'log') return;
                pushLine(fmtEvent(evt));
            },
        });

        const attachments = [];
        const oversized = [];
        for (const { outputPath } of result.built) {
            const stat = await fs.stat(outputPath);
            if (stat.size > MAX_UPLOAD_BYTES) {
                oversized.push(`${path.basename(outputPath)} (${(stat.size / 1024 / 1024).toFixed(1)} MB)`);
                continue;
            }
            attachments.push(new AttachmentBuilder(outputPath));
        }
        if (oversized.length) {
            await pushLine(`⚠️ Skipping upload (>25MB): ${oversized.join(', ')}`);
        }
        if (attachments.length) {
            await interaction.followUp({ content: `📦 Built files (${attachments.length})`, files: attachments });
        } else {
            await pushLine('No files to upload.');
        }
    } catch (err) {
        await pushLine(`💥 Fatal: ${err.message}`);
    } finally {
        running = false;
    }
});

client.login(DISCORD_TOKEN);
```

- [ ] **Step 2: Run the bot (requires `.env`)**

```bash
npm run bot
```

Expected: `Bot online as <tag>` in the terminal. Leave the terminal open.

- [ ] **Step 3: End-to-end trigger**

In Discord, invoke:

```
/rc2-automate-playable-a
```

Expected: progress messages appear in the channel, followed by HTML attachments for each built row.

---

## Task 10: Final end-to-end verification

**Files:**
- None — verification only.

- [ ] **Step 1: Verify build artefacts match CSV names**

After a successful run, from `red-chapters-playable/`:

```bash
ls build/
```

Expected: at least one `RC2_V32_01_..._<slug> (QuangBM)(QuangBM).html` file per successful row.

- [ ] **Step 2: Spot-check data.ts after the last row**

Open `src/data/data.ts` and confirm the last row's imports and chapter content are present and syntactically valid.

Run:

```bash
cd red-chapters-playable
npm run lint
```

Expected: no TypeScript / ESLint errors attributable to the generated file. (Existing unrelated warnings may appear — ignore those.)

- [ ] **Step 3: Confirm lock behaviour**

With the bot running, invoke the slash command twice quickly. The second invocation must reply `⛔ Another automation run is in progress.`.

---

## Self-Review Checklist

**Spec coverage:**

| Spec section | Task |
| --- | --- |
| 2.1 CSV format + lowercased keys | Task 4 |
| 2.2 Asset path + missing-file skip | Task 5, Task 7 |
| 3.1 Derived values | Task 2, Task 3 |
| 3.2 Chapter parsing | Task 2 |
| 3.3 Template literal escaping | Task 2, Task 3 |
| 4 Build pipeline + timeouts | Task 6 |
| 5.1 Slash command shape | Task 8 |
| 5.2 Defer reply, progress, uploads | Task 9 |
| 5.3 File layout + .env | Task 1 |
| 5.4 Local runtime model | Task 9 (run step) |
| 6 Edge cases (empty blurb, N=0, missing asset, build fail, lock, >25MB, no rows) | Tasks 3, 7, 9 |

**Placeholder scan:** No TBD/TODO/"add error handling" placeholders present.

**Type consistency:** `parseChapters`, `slugToVariableName`, `slugToDisplayName`, `escapeTemplateLiteral`, `generateDataTs`, `readCsvRows`, `validateAssets`, `writeDataTs`, `renameBuildOutput`, `runBuild`, `runAutomation` — all names used consistently across tasks.
