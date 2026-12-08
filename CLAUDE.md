# Red Chapters Playable Project — Claude Context

This document lets Claude skip codebase re-analysis when adding new playable formats / types.

## Project layout

```
Playable_Project/
├── red-chapters-playable/        # The actual React + Vite playable app
├── typeD.html                    # AppLovin wrapper that loads the built playable from CDN
├── typeE.html                    # Same wrapper, different CDN URL
├── v8/                           # Misc PNG banners (not part of build)
└── *.csv                         # Creative meta tables (not part of build)
```

All source code lives under `red-chapters-playable/`. The `typeX.html` files at the root are **just AppLovin script wrappers** — they do not contain the playable; they fetch a pre-built JS bundle from `res1.applovin.com`.

## Tech stack

- **React 18 + TypeScript + Vite**
- **framer-motion** for animations (`motion`, `AnimatePresence`, `useScroll`, `useTransform`, `useMotionValueEvent`, `useSpring`)
- **Tailwind CSS** + **CSS Modules** (`*.module.scss`) — most layouts use SCSS modules; debug panels use Tailwind utility classes
- **clsx** for conditional class names

## The "Playable Type" architecture

The app shows ONE story (or in Type E: a rotating set) styled per a `playableType` config. Each type is a separate top-level view component in `src/components/`.

| Type | Component file              | Style                                                    |
|------|-----------------------------|----------------------------------------------------------|
| A    | `DefaultViewe.tsx`          | Dark mode reader                                         |
| B    | `LightView.tsx`             | White mode reader                                        |
| C    | `MagazineView.tsx`          | Editorial magazine cream `#F2EADD`                       |
| D    | `ReaderAppView.tsx`         | Reader-app mockup (search bar, tabs, hero, CTA)          |
| E    | `HotSearchView.tsx`         | Hot Search rotating cover deck                           |
| F    | `HomeFormatView.tsx`        | Hot Home: header+search from E + 4-story grid + per-story reader |
| L    | `HeaderBannerView.tsx`      | White reader + fixed header banner (shrinks 20% on scroll) + pink Keep Reading pill (V82, interactive) |

The active type is selected at:

- **Production:** `src/data/configs.ts` → `CONFIGS.Layout.playableType`
- **Dev preview:** runtime toggle via `DevPreviewPanel` (`src/components/DevPreviewPanel.tsx`)

### Routing

`src/components/StoryView.tsx` is the single switch:

```ts
if (type === "B") return <LightView ... />;
if (type === "C") return <MagazineView ... />;
if (type === "D") return <ReaderAppView ... />;
if (type === "E") return <HotSearchView onCallToAction={onCallToAction} />;
if (type === "F") return <HomeFormatView onCallToAction={onCallToAction} />;
return <DefaultView ... />; // type A is the fallback
```

Types E and F are special: both ignore the `story` prop and render their own data sourced from `src/data/hotSearchData.ts` (auto-generated from CSV).

## Recipe — adding a new Type (e.g. Type F)

1. **Extend the union** `'A' | 'B' | 'C' | 'D' | 'E'` → add `| 'F'` in:
   - `src/App.tsx`
   - `src/components/StorySelection.tsx`
   - `src/components/StoryView.tsx`
   - `src/components/DevPreviewPanel.tsx`
   - `src/data/configs.ts` (also update the JSDoc next to `playableType`)

2. **Add label** to `TYPES` array and `TYPE_LABELS` record in `DevPreviewPanel.tsx`.

3. **Create the view** at `src/components/NewView.tsx` + `NewView.module.scss`. Match the props shape used by sibling views:
   ```ts
   interface XViewProps {
     data: AppData;
     story: Story;
     onBack: () => void;
     onCallToAction: () => void;
   }
   ```
   For non-story views (like Type E), only `onCallToAction` is required.

4. **Wire the route** in `StoryView.tsx`:
   ```ts
   if (type === "F") return <NewView data={data} story={story} ... />;
   ```

5. **Reuse the clipboard pattern** (see below) so users can paste the story slug after install.

## Clipboard pattern (copy-on-CTA)

Every type follows the same shape — see `LightView.tsx` lines ~180-210 for canonical version:

```ts
const codeToCopyRef = useRef<string>("");

// Update ref via IntersectionObserver as user scrolls (or via timer in Type E)
useEffect(() => { /* observe chapter refs and set codeToCopyRef.current */ }, [...]);

const handleCallToAction = async () => {
  const textToCopy = codeToCopyRef.current;
  if (!textToCopy) { onCallToAction(); return; }
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(textToCopy);
    } else {
      // textarea + execCommand fallback for webviews
    }
  } catch (err) { console.warn("Clipboard copy skipped:", err); }
  finally { onCallToAction(); }
};
```

Helper `copyToClipboard()` exists at `src/data/utils.ts` but most views inline the logic to keep error/fallback handling local.

### Debug clipboard tool

Each view renders a fixed top-right panel when `CONFIGS.Dev.isDebug === true`. It shows the current `codeToCopyRef` value and lets the tester override it. Copy this UI verbatim for new types — it's expected by QA.

## Data flow

- `src/mockData.ts` re-exports `Data_Ver7_01` from `src/data/AppData.ts` as `MockData`.
- `src/data/AppData.ts` builds an `AppData` from the single `CurrentStory` in `src/data/data.ts`.
- `src/data/data.ts` is the file you edit to swap which story ships in production. It picks cover/banner/text/custom images from `src/assets/cover/<slug>-{cover,baner,text,custom}.png`.
- Dev preview cycles through `src/data/devStories.ts`, which is **auto-generated** by `automation/prepare-dev.cjs` from CSV. Don't hand-edit.

### Action / open store

`src/data/openLinkApp.ts` wraps every ad-network's CTA bridge (`openAppStore`, `ExitApi`, `dapi.openStoreUrl`, `FbPlayableAd.onCTAClick`, `install`, `mraid.open`, `callSDK`). Always call `openLinkApp()` on CTA — never hard-code a store URL.

## Assets

- **Story covers/banners:** `src/assets/cover/<slug>-{cover,baner,text,custom}.png`
- **Standalone JPG covers (used by Type E pool):** `src/assets/cover/<slug>.jpg`
  - Active Type E pool (4 covers): `blood-deep`, `the-heir-they-discarded`, `the-seventh-time`, `what-the-cord-knew`
  - `ashborn.jpg` and `the-ninth-howl.jpg` exist on disk but are **excluded** from the Type E pool by request.
- **App icon:** `src/assets/Icon/icon.png` (note capital `Icon/` folder)
- **Cover ribbon:** `src/assets/assest_v11/ribbon_1.png`
- **Tutorial scroll-hint hand:** `src/assets/cover/tutorial.png`

`src/vite-env.d.ts` declares `*.png`, `*.jpg`, `*.jpeg`, `*.svg` modules — you can import any image directly.

## Configs (`src/data/configs.ts`)

Single static class `CONFIGS` with sub-objects:

- `CONFIGS.Dev.isDebug` — toggles dev panels
- `CONFIGS.Layout.playableType` — which type renders in production
- `CONFIGS.Layout.Font.{default,Merriweather}` — switches `data-font` attr on `<html>`
- `CONFIGS.Layout.audioTransition.isUse` — when true, ALL types are bypassed and `AudioView` renders instead
- `CONFIGS.Layout.halfCoverBook.isUse` / `fullCorverBook.isUse` — used by Type B's hero scaling
- `CONFIGS.Story.isShowChapterText` / `isChapterHasUnderLine` — story chapter header rendering

## Build / dev commands

From `red-chapters-playable/`:

```bash
npm run dev               # vite dev server
npm run dev:preview       # regenerates devStories.ts from CSV, then dev
npm run build             # vite build → dist/
node build-inline.cjs     # inlines build into single playable HTML for ad networks
```

Type-check only:
```bash
./node_modules/.bin/tsc -b
```

## Conventions / gotchas

- **DefaultView is named `DefaultViewe.tsx`** (extra `e`) — keep the typo, it's load-bearing.
- All views follow a **`max-width: 820px` centered container** for tablet/PC.
- **CTA buttons** are red pill-shaped with `ctaPulse` keyframe (1.6s ease-in-out infinite). Type E uses the same animation.
- **Responsive breakpoints:** primary `@media (min-width: 740px)` for tablet/PC. Some views also handle `@media (max-height: 700px)` for short phones.
- The `webResponsiveStyle` from `provider/Provider` returns `'is-pc' | 'is-tablet' | 'is-phone'` — used for conditional CTA placement.
- **Clipboard refs** (`codeToCopyRef`) avoid re-renders — never store as state.
- **`openLinkApp()` is always called via `onCallToAction` prop.** Don't import it inside view components.

## Type E / F data — `src/data/hotSearchData.ts`

Both Type E and Type F read their content from `src/data/hotSearchData.ts`, which is **auto-generated** by `automation/prepare-hot-data.cjs` from a CSV like `rc2_creative_playable.csv`. Do not hand-edit.

CSV contract:
- **Type E config row** — `slug,type=E,blurb,title,contenteachchapterx,contenteachchaptery,name`
  - `slug`: the slug to show as the FIRST cover in the rotation
  - `contenteachchapterx`: comma-separated list of slugs that form the rotation pool (e.g. `the-heir-they-discarded, the-cursed-blood, blood-deep, made-to-match, the-seventh-time`)
- **Type F story rows** — one per story
  - `slug`: story slug (also used to resolve the cover image)
  - `title`: display title
  - `contenteachchapterx` (+ optional `chaptery`): full chapters text. Splits on `^Chapter \d+:` headers via the existing `parseChapters` helper.

Generated exports:
- `HOT_E_INITIAL_SLUG: string` — first cover for HotSearchView
- `HOT_E_POOL: HotCover[]` — `{ slug, title, src }` rotation pool for E
- `HOT_F_STORIES: HotStory[]` — `{ slug, title, src, chapters: [{header, body}] }` for F

Cover resolution: prefers `src/assets/cover/<slug>.jpg`, falls back to `src/assets/cover/<slug>-cover.png`. Slugs without either are skipped with a warning.

Regenerate when CSV changes:
```bash
cd red-chapters-playable
node automation/prepare-hot-data.cjs --csv ../rc2_creative_playable.csv
```

(Or set `HOT_CSV_PATH` in `automation/.env` and omit `--csv`.)

## Type E specifics

`HotSearchView.tsx` differs from A-D:

- No `data` / `story` / `onBack` props — only `onCallToAction`
- Imports `HOT_E_POOL` + `HOT_E_INITIAL_SLUG` from `hotSearchData.ts`. First card in stack is always the initial slug; remaining 3 are random from the rest of the pool.
- Clipboard runs silently — auto-writes the new front cover's title via inline `silentClipboardWrite` on every rotation, plus a re-write on CTA click. No visible badge; verify via `CONFIGS.Dev.isDebug = true`.
- Layout uses a `flex: 2` stage + `flex: 1` `bottomSpacer` so the subtitle and CTA sit at roughly the 2/3 mark vertically, not pinned to the bottom.
- Rotation interval: `2600ms`. Slide animation: `1.17s`. Subtitle fade: `0.65s`.

## Type F specifics

`HomeFormatView.tsx` is a two-screen view:

- **Home screen:** header (icon + "Hot Search") + search bar + 2x2 grid of the first 4 `HOT_F_STORIES`. Each card = cover (red border) + title + "Read" badge. Tap → opens reader.
- **Reader screen:** cover + title + scrollable chapter list (`max-height: 50vh`, hidden scrollbar) + sticky bottom CTA "Read Now!". Back button at top-left to return to grid.
- Clipboard target updates each time the user opens a story (`silentClipboardWrite` on the title); CTA click does the full clipboard write + `onCallToAction`.
- Same debug panel as E (gated by `CONFIGS.Dev.isDebug`).
- Maintains a `cards` state of `STACK_SIZE = 4` entries forming a 3D coverflow stack
- `setInterval` every `ROTATE_INTERVAL_MS = 2000` ms shifts the front card out and pushes a new random one to the back
- Each rotation updates `codeToCopyRef.current` to the new front card's title (unless tester overrode it)
- Click anywhere on the container OR the "Read Now!" button → `handleCallToAction()` (copy + `openLinkApp`)
- Title is hard-coded to `"Hot Search"`; subtitle uses the front cover's `title` field from `COVER_POOL`

To add/remove covers: edit the `COVER_POOL` array at the top of `HotSearchView.tsx`. Each entry needs `{ slug, title, src }`.

## Interactive format 1 (V81) — the-cursed-blood

Card chọn đáp án (banner trên cùng + box xanh đêm) viết nội dung đáp án vào truyện, khóa-blur phần sau cho tới khi chọn, CTA ở lần bấm thứ 4.
Áp dụng cho Type A/B/C/D, dạng 3 chapter và 5 chapter (chỉ chapter đầu). Chi tiết, lệnh build và cách áp dụng truyện mới:
**`red-chapters-playable/docs/V81_interactive-format-1.md`** (đọc file này trước khi làm interactive cho truyện khác).
Nhánh git: `V81_interrative`. Dữ liệu: `src/assets/interactive/*probe.html` + `payload.json` → `automation/prepare-interactive.cjs`.
Ảnh header của thẻ interactive (semi-real, sinh bằng Gemini) — style guide + script dùng lại cho truyện khác:
**`red-chapters-playable/docs/interactive-banner-style-guide.md`**, `automation/gen-interactive-banners.py`.

## V82 — Type L (Header Banner) + build/82

Thêm Type L (`HeaderBannerView.tsx`): banner cố định + trang trắng + nút hồng Keep Reading, có interactive (max 4 card, end card hồng) như A-D.
File build: `build/82/<mạng>/RC3_Playable_V82_NN_Type?_…` (A-D = 01-08, **L = 09 Hook3 / 10 5-chapter**). Lệnh + chi tiết: mục 14 của
`red-chapters-playable/docs/V81_interactive-format-1.md`.
