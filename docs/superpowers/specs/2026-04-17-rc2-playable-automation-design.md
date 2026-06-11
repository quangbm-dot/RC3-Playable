# RC2 Playable Automation Tool — Design Spec

**Date:** 2026-04-17
**Owner:** QuangBM
**Status:** Approved for implementation planning

## 1. Goal

Automate the repetitive workflow of generating Unity-inlined HTML playables for the RC2 Creative project. Each build requires:

1. Editing `src/data/data.ts` (image imports, blurb, chapter headers, chapter content, app slugs, story variable name).
2. Running `npm run build`.
3. Running `node build-inline.cjs unity`.
4. Renaming the resulting `build/index-unity.html` to a specific name.

Today this is done by hand for every row of every CSV. Target: trigger one Discord slash command and have the bot produce all HTML files.

## 2. Inputs

### 2.1 CSV (hardcoded path)

Path: `D:\Quang\Works\12. RC_2\Creative\Playable_Project\rc2_creative_playable.csv`

Columns:

| Column | Meaning |
| --- | --- |
| `slug` | Kebab-case story id (e.g. `the-cursed-blood`). Also used to locate asset images and to build the `storyDataInApp` entries. |
| `type` | Version variant. Currently only `A`. Other types may be added later. The Playable-A automation processes only `type === 'A'`. |
| `blurb` | Free-form blurb text. May be empty. |
| `contenteachchapterx` | First half of chapter content (chapters typically 1–3). |
| `contenteachchaptery` | Second half of chapter content (chapters 4+). May be empty. |
| `name` | Output filename (without extension), e.g. `RC2_V32_01_Hook3Chapters_the-cursed-blood (QuangBM)(QuangBM)`. The duplicated `(QuangBM)` is intentional — it is a naming convention. |

Chapter content inside `contenteachchapterx` / `contenteachchaptery` always starts each chapter with a header line in the form:

```
Chapter <N>: <Title>
```

### 2.2 Asset images (local)

Folder: `src/assets/<version>/` (where `<version>` is passed as a Discord command argument, e.g. `v32`).

File names per slug:

- `<slug>-cover.png`
- `<slug>-baner.png` *(note: existing codebase uses `baner`, not `banner`; keep this typo to match existing imports)*
- `<slug>-text.png`

If any of the three files are missing for a slug, that row is **skipped** with an error logged to Discord.

## 3. Per-row transformation of `data.ts`

For every CSV row selected for processing, `automate.cjs` rewrites `src/data/data.ts` end-to-end from a template. The template resembles the current file structure:

```ts
import Cover from "../assets/<version>/<slug>-cover.png";
import Banner from "../assets/<version>/<slug>-baner.png";
import Text from "../assets/<version>/<slug>-text.png";

import ribbonImg from "../assets/assest_v11/ribbon_1.png";
import type { StoryPath } from "./types";

export const <VariableName>: StoryPath = {
    name: "<Display Name>",
    image: Cover,
    titleImage: Banner,
    chapterText: ``,
    blurb: `<blurb>`,
    ribbonImg: ribbonImg,
    storyTitleImg: Text,
    ChapterHeader: [<headers>],
    storyDataInApp: [<slugEntries>],
    ContentEachChapter: [
        `<chapter1>`,
        `<chapter2>`,
        ...
    ]
}
```

### 3.1 Derived values

| Target | Derivation |
| --- | --- |
| `<version>` | From Discord command argument. |
| `<slug>` | CSV column. |
| `<VariableName>` | Slug in PascalCase. `the-cursed-blood` → `TheCursedBlood`. |
| `<Display Name>` | Slug in Title Case, hyphens to spaces. `the-cursed-blood` → `The Cursed Blood`. |
| `<blurb>` | CSV `blurb` (empty string if blank). |
| `<headers>` | Array of `"Chapter N: Title"` strings in the order found in the parsed content. |
| `<chapterN>` | Array of chapter bodies (text after the header, before the next header). |
| `<slugEntries>` | `["<slug>:1", "<slug>:2", ..., "<slug>:N"]` where N is the chapter count. |

### 3.2 Chapter parsing

1. `fullContent = (contenteachchapterx + '\n' + contenteachchaptery).trim()`
2. Split using regex `/^(Chapter \d+:[^\n]*)$/m` (multi-line mode). This yields alternating tokens: `[preamble, header1, body1, header2, body2, ...]`.
3. Discard `preamble` if empty.
4. Build `ChapterHeader[]` from the trimmed header tokens (keep the `Chapter N: Title` format verbatim per user preference).
5. Build `ContentEachChapter[]` from the trimmed body tokens.
6. N (chapter count) is derived from these arrays' length — variable per row.

If both `contenteachchapterx` and `contenteachchaptery` are empty (so N = 0), the row is skipped with a warning.

### 3.3 Safe escaping for template literals

Chapter content and blurb are rendered inside backtick template literals. Each string is escaped with:

```js
str.replace(/\\/g, '\\\\')
   .replace(/`/g, '\\`')
   .replace(/\$\{/g, '\\${')
```

This prevents stray backticks or `${...}` sequences in the source content from breaking the generated TypeScript.

## 4. Build pipeline per row

After `data.ts` is rewritten:

1. `cd red-chapters-playable && npm run build` (timeout: 5 minutes).
2. `node build-inline.cjs unity` (timeout: 2 minutes).
3. If either step exits non-zero, capture stderr, log to Discord, skip to the next row.
4. On success, rename `build/index-unity.html` → `build/<name>.html` where `<name>` comes from the CSV `name` column verbatim (including the duplicated `(QuangBM)`).

## 5. Discord bot

### 5.1 Command

```
/rc2-automate-playable-a version:<string> [slug:<string>]
```

- `version` (required): the asset folder segment (e.g. `v32`).
- `slug` (optional): if supplied, only rows with the given slug are processed. Otherwise all rows with `type === 'A'` are processed.

Discord slash commands cannot contain `/` as a separator, so the command name uses hyphens (`rc2-automate-playable-a`).

### 5.2 Flow

1. On command invocation, acknowledge with `deferReply()` to avoid the 3-second interaction timeout.
2. Check a global processing lock; if another run is in progress, reject.
3. Stream progress by editing the initial reply:
   - `⏳ Starting automation — N rows matched (version=v32)`
   - After each row: `[i/N] <slug> ✅` or `[i/N] <slug> ❌ <short error>`
4. When all rows complete, upload each successfully built `build/<name>.html` as a message attachment. Each upload respects Discord's 25 MB per-file limit. Files larger than 25 MB are listed but not uploaded, with a note.
5. Release the lock. Final summary line: `Done. X built, Y skipped.`

### 5.3 Files and configuration

```
red-chapters-playable/
└── automation/
    ├── automate.cjs               // exports runAutomation({ version, slug? })
    ├── discord-bot.cjs            // discord.js client, slash handler
    ├── register-commands.cjs      // one-shot Discord REST call
    ├── package.json               // deps: discord.js, csv-parse, dotenv
    ├── .env.example
    └── .env                       // gitignored
```

`.env` variables:

- `DISCORD_TOKEN` — bot token
- `CLIENT_ID` — application ID
- `GUILD_ID` — target guild (server) for guild-scoped command registration (instant availability; no 1-hour global command delay)

### 5.4 Runtime model

- Bot runs on the user's local Windows machine via `node discord-bot.cjs`.
- When the machine/terminal is closed, the bot goes offline. Out of scope: auto-start, VPS deployment.

## 6. Edge cases

| Case | Behaviour |
| --- | --- |
| Empty blurb | `blurb: \`\`` |
| Both chapter columns empty (N = 0) | Skip row, log warning |
| Missing asset image file | Skip row, log error, continue |
| `npm run build` or `build-inline.cjs` fails | Capture stderr tail (last 500 chars), log to Discord, continue |
| Command invoked while another is running | Reject new invocation immediately |
| Output HTML > 25 MB | List in summary but skip upload |
| Row missing from CSV / no rows match | Reply "No rows matched" and exit |

## 7. Out of scope

- Type B / other variants (only `A` supported initially).
- Remote/cloud asset storage (Google Drive, GitHub, Cloudinary). Assets live in `src/assets/<version>/`.
- Parallel row processing (rows are sequential because `data.ts` is shared state).
- Automatic CSV upload through Discord (CSV path is hardcoded; future work if needed).
- Cleanup of old `build/*.html` files between runs.
- Unit tests for the automation scripts (can be added later; CSV + build pipeline is primarily verified end-to-end by the Discord run).

## 8. Open questions

None at spec approval time. Any new requirements will be handled as follow-up specs.
