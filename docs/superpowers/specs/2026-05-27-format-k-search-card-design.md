# Format K — Search Card View Design

**Date:** 2026-05-27
**Author:** brainstormed via Claude Code
**Status:** approved by user, in implementation

## Goal

Add a new playable type **Format K** to the Red Chapters playable app: a non-reader static landing page that promotes the story via a "search this in the app" call-to-action card, a decorative promo quote, a single hero scene image (`story.customImage`), and a pink/red gradient CTA pill. No chapter scroll, no internal scroll — everything fits one screen.

Format K skips letter `J` per user request — the union becomes `'A' | 'B' | ... | 'I' | 'K'`.

## Non-goals

- No chapter rendering or per-chapter scroll observer.
- No changes to Formats A–I.
- No new asset files (no PNG ornaments — corner ornaments are inline SVG).
- No new clipboard utility module (inline the same `try/catch/finally` pattern as A-I).
- No new shared data source — read `story.title`, `story.customImage`, and `story.storyDataInApp[0]` only.

## User-visible behavior

1. Page renders a white centered container (max-width 820px) with five stacked elements (top → bottom):
   1. **Story title** in large bold dark text (`story.title`).
   2. **Pink "search" card** with a magnifying-glass SVG icon and the message:
      `Download the app and search '{prefix}...', It will automatically jump to the book.`
      where `{prefix}` = `story.title.slice(0, 12)` rendered in pink-underline accent style.
   3. **Promo quote box** with a cream background, four gold filigree SVG corner ornaments, and the hard-coded text:
      `📚✨ Dive into endless stories and enjoy your reading journey today! 🎉`
   4. **Single scene image** — `story.customImage`, fullwidth of container, aspect ratio approximately 16:9, rounded corners, `object-fit: cover`.
   5. **CTA pill button** — pink→red gradient, white bold uppercase text `Read the full version` flanked by two ⭐ stars, animated `ctaPulse_K` 1.6s, fixed at bottom of viewport.
2. On CTA tap: copy `chapters[0]?.data` (which resolves to `story.storyDataInApp[0]` — e.g. `his-best-kept-secret-was-me:1`) to clipboard using the project's canonical `navigator.clipboard` → `execCommand` fallback pattern. Then call `onCallToAction()`.
3. When `CONFIGS.Dev.isDebug === true`, show the standard debug clipboard panel (top-right, identical to A-I).
4. No scroll behavior — the page is a single static screen. On viewports too short to fit comfortably, the image shrinks first; the title, card, and quote keep their min sizing.

## Architecture

### New files

| File                                            | Notes                                                                                                 |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `src/components/SearchCardView.tsx`             | Exports `SearchCardView`. Props: `{ data, story, onBack, onCallToAction }`. `onBack` accepted but unused. |
| `src/components/SearchCardView.module.scss`     | All styles — no reuse of `DefaultView.module.scss` because the layout is structurally different.       |

### Files to modify (5 plumbing files — same recipe as Format I)

| File                                       | Change                                                                                                 |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| `src/App.tsx`                              | Extend `PlayableType` union `... \| 'I'` → `... \| 'I' \| 'K'`                                         |
| `src/components/StorySelection.tsx`        | Same union extension                                                                                   |
| `src/components/StoryView.tsx`             | Same union extension + import `SearchCardView` + `if (type === "K") return <SearchCardView ... />`     |
| `src/components/DevPreviewPanel.tsx`       | Same union extension + `'K'` in `TYPES` + `K: 'K · Search Card'` in `TYPE_LABELS`                      |
| `src/data/configs.ts`                      | Same union extension + extend the `playableType` JSDoc with `'K' = static search-card landing (SearchCardView)` |

## Layout (DOM structure)

```
<div class="root">                                      // white BG, fixed full screen, no scroll
  {Dev.isDebug && <DebugPanel />}                       // top-right (copy from LightHView verbatim)

  <div class="container">                               // max-width 820px, flex column, gap 14px

    <h1 class="title">{story.title}</h1>                // bold dark

    <div class="searchCard">                            // pink #FCE7F3 rounded
      <SearchIcon />                                    // SVG magnifier
      <p>
        Download the app and search
        <span class="searchPrefix">'{prefix}...'</span> // pink-underline
        , It will automatically jump to the book.
      </p>
    </div>

    <div class="quoteBox">                              // cream #FFF8E1
      <OrnamentSvg class="cornerTL" />                  // 4 corners, same SVG rotated
      <OrnamentSvg class="cornerTR" />
      <OrnamentSvg class="cornerBL" />
      <OrnamentSvg class="cornerBR" />
      <p class="quoteText">📚✨ Dive into endless stories and enjoy your reading journey today! 🎉</p>
    </div>

    <div class="scene">                                 // story.customImage fullwidth
      <img src={story.customImage} alt={story.title} />
    </div>
  </div>

  <div class="ctaWrap">                                 // fixed bottom
    <button class="ctaButton" onClick={handleCallToAction}>
      <span class="star">⭐</span>
      Read the full version
      <span class="star">⭐</span>
    </button>
  </div>
</div>
```

## Visual tokens (`SearchCardView.module.scss`)

| Token              | Value                                                |
| ------------------ | ---------------------------------------------------- |
| Page BG            | `#FFFFFF`                                            |
| Title color        | `#1A1A1A`                                            |
| Search card BG     | `#FCE7F3`                                            |
| Search card border | `#F9A8D4`                                            |
| Search accent      | `#DB2777` (pink-underline for the prefix)            |
| Quote box BG       | `#FFF8E1`                                            |
| Quote border       | `#E8D5A0`                                            |
| Ornament gold      | `#C9A227`                                            |
| CTA gradient       | `linear-gradient(135deg, #FF6B9D 0%, #E91E63 100%)`  |
| CTA shadow         | `0 8px 20px rgba(233, 30, 99, 0.55)`                 |
| Star color         | `#FFD700`                                            |

## Key SCSS classes (summary)

```scss
@keyframes ctaPulse_K {
  0%, 100% { transform: scale(1); }
  50%      { transform: scale(1.04); }
}

.root              { position: relative; min-height: 100vh; width: 100vw; background: #FFFFFF; overflow: hidden; }
.container         { max-width: 820px; margin: 0 auto; padding: 18px 18px 120px; display: flex; flex-direction: column; gap: 14px; box-sizing: border-box; }

.title             { font-size: 24px; font-weight: 800; color: #1A1A1A; margin: 0; line-height: 1.2; }

.searchCard        { background: #FCE7F3; border: 1px solid #F9A8D4; border-radius: 14px; padding: 12px 14px; display: flex; gap: 10px; align-items: center; }
.searchIcon        { width: 30px; height: 30px; flex: 0 0 auto; color: #DB2777; }
.searchText        { margin: 0; font-size: 14px; line-height: 1.45; color: #1A1A1A; }
.searchPrefix      { color: #DB2777; font-weight: 700; text-decoration: underline; }

.quoteBox          { position: relative; background: #FFF8E1; border: 1px solid #E8D5A0; border-radius: 14px; padding: 22px 26px; }
.quoteText         { margin: 0; font-size: 15px; line-height: 1.5; color: #5C4A1A; text-align: center; }
.corner            { position: absolute; width: 32px; height: 32px; color: #C9A227; }
.cornerTL { top: 6px;    left: 6px;    }
.cornerTR { top: 6px;    right: 6px;   transform: scaleX(-1); }
.cornerBL { bottom: 6px; left: 6px;    transform: scaleY(-1); }
.cornerBR { bottom: 6px; right: 6px;   transform: scale(-1, -1); }

.scene             { width: 100%; aspect-ratio: 16 / 10; border-radius: 12px; overflow: hidden; box-shadow: 0 8px 20px rgba(0, 0, 0, 0.18); }
.scene img         { width: 100%; height: 100%; object-fit: cover; display: block; }

.ctaWrap           { position: fixed; bottom: 0; left: 0; right: 0; z-index: 10; padding: 14px 18px 22px; background: linear-gradient(to top, rgba(255,255,255,1) 0%, rgba(255,255,255,0) 100%); display: flex; justify-content: center; pointer-events: none; }
.ctaButton         { pointer-events: auto; background: linear-gradient(135deg, #FF6B9D 0%, #E91E63 100%); color: #fff; font-size: 18px; font-weight: 800; padding: 14px 32px; border-radius: 999px; border: none; box-shadow: 0 8px 20px rgba(233,30,99,0.55); animation: ctaPulse_K 1.6s ease-in-out infinite; display: inline-flex; align-items: center; gap: 10px; cursor: pointer; text-transform: capitalize; }
.star              { color: #FFD700; font-size: 18px; }

@media (min-width: 740px) {
  .title       { font-size: 30px; }
  .searchText  { font-size: 15px; }
  .quoteText   { font-size: 17px; }
  .ctaButton   { font-size: 22px; padding: 16px 40px; }
  .corner      { width: 40px; height: 40px; }
}
@media (max-height: 700px) {
  .container   { gap: 10px; padding: 12px 14px 100px; }
  .title       { font-size: 20px; }
  .searchCard  { padding: 10px 12px; }
  .quoteBox    { padding: 16px 20px; }
  .quoteText   { font-size: 13px; }
  .scene       { aspect-ratio: 16 / 8; }
}
```

## Inline SVG components (in `SearchCardView.tsx`)

### Magnifying-glass icon

```tsx
function SearchIcon(props: { className?: string }) {
  return (
    <svg className={props.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <line x1="20" y1="20" x2="15.2" y2="15.2" />
    </svg>
  );
}
```

### Corner ornament (gold filigree — single source, rotated for 4 corners)

```tsx
function OrnamentCorner({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
      <path d="M2 14 C 2 8, 8 2, 14 2" />
      <path d="M6 12 C 6 8, 8 6, 12 6" />
      <circle cx="10" cy="10" r="1.6" fill="currentColor" stroke="none" />
      <path d="M2 22 L 6 22 L 6 18" />
      <path d="M22 2 L 22 6 L 18 6" />
    </svg>
  );
}
```

The same component is reused at all four corners with CSS `transform` flips (`scaleX(-1)`, `scaleY(-1)`, `scale(-1,-1)`) to mirror it across both axes.

## Implementation pattern

### State / refs (minimal — no chapter observer needed)

```ts
const codeToCopyRef = useRef<string>("");
// Debug panel state (same as A-I)
const [inputValue, setInputValue] = useState("");
const [confirmedCode, setConfirmedCode] = useState("");
```

### Code seeding

On mount, derive `codeToCopyRef.current = story.storyDataInApp?.[0] ?? ""`. No IntersectionObserver — the format has no scrollable chapter list.

### Title prefix derivation

```ts
const titlePrefix = useMemo(() => {
  const t = (story.title || story.name || "").trim();
  if (t.length <= 12) return t;
  return t.slice(0, 12);
}, [story.title, story.name]);
```

Used as: `'{titlePrefix}...'` in the searchCard text.

### CTA handler

Copy verbatim from `LightHView.tsx:185-213` — same try/catch/finally with `navigator.clipboard` → textarea + `execCommand` fallback → swallow error → always call `onCallToAction()`.

### Debug panel

Copy the entire `{CONFIGS.Dev.isDebug && (<div className="fixed top-20 right-4 ...">...)}` block from `LightHView.tsx:224-264` verbatim (includes `inputValue` / `confirmedCode` state and handlers).

## Wiring details

### `configs.ts`

```ts
playableType: 'D' as 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'K',
```

JSDoc adds: `, 'K' = static search-card landing (SearchCardView)`. Note: J is intentionally skipped per user request.

### `StoryView.tsx`

```ts
import { SearchCardView } from "./SearchCardView";
// ...
typeOverride?: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'K';
// ...
if (type === "K") {
  return <SearchCardView data={data} story={story} onBack={onBack} onCallToAction={onCallToAction} />;
}
```

### `DevPreviewPanel.tsx`

```ts
type PlayableType = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'K';
const TYPES: PlayableType[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'K'];
const TYPE_LABELS: Record<PlayableType, string> = {
  // ...existing...
  I: 'I · Whisper',
  K: 'K · Search Card',
};
```

### `App.tsx` and `StorySelection.tsx`

Extend their `PlayableType` union to include `'K'`. No behavioral change.

## Testing checklist

Manual test in the dev preview panel (toggle to **K · Search Card**):

- [ ] White page renders with title, pink search card, cream quote box, scene image, and CTA pill — all visible without scroll on standard phone viewports.
- [ ] Title shows `story.title` (e.g. "His Best-Kept Secret Was Me").
- [ ] Search card shows the title prefix `'His Best-Kep...'` in pink-underline accent.
- [ ] Promo quote: exact text `📚✨ Dive into endless stories and enjoy your reading journey today! 🎉` — emojis render, ornaments visible at 4 corners.
- [ ] Scene image: `story.customImage` renders, fills the container, no distortion.
- [ ] CTA: pulses 1.6s, stars visible, capitalized "Read the full version" text.
- [ ] Tap CTA → clipboard contains `story.storyDataInApp[0]` AND `onCallToAction()` was invoked (story opens or store opens depending on adapter).
- [ ] With `CONFIGS.Dev.isDebug = true`: debug panel appears top-right; override flow works.
- [ ] Switching to other formats from the dev panel still works (no regression).
- [ ] Responsive: ≥740px width — title/text/CTA grow. Short height (≤700px) — image aspect shrinks to 16:8, gaps tighten.
- [ ] `tsc -b` passes; `npm run build` succeeds.

## Risks / open questions

- **Title overflow:** `story.title` can be long (≥30 chars). With `font-size: 24px` and `max-width: 820px - padding`, it should wrap to ≤2 lines. If a future story has a very long title, it will wrap to 3 lines and may compress vertical space for the scene image. Plan: rely on `aspect-ratio` and let the flex column overflow gracefully; revisit if a long-title story ships in production.
- **No story.customImage:** If `story.customImage` is undefined, the `<img>` will fail to render. Plan: fallback to `story.image` (cover) at runtime — `src={story.customImage || story.image}`.
- **Emoji rendering:** Emojis in the quote (📚✨🎉) and CTA (⭐) render differently per OS but are stable for the playable use case (Mintegral webview is Chromium-based on Android, WebKit on iOS — both render these glyphs).
- **No git in workspace:** spec saved but cannot be committed via `git`. Per project convention this is acceptable.

## Decisions log

- **Source of "search code":** title prefix (first 12 chars + `...`), NOT a numeric code. (User-confirmed — clarified that "4196" in the reference image was just example; actual implementation should display first chars of the story title.)
- **Scene image:** single full-width image using `story.customImage` (e.g. `the-bastard-heir-custom.png`), NOT two side-by-side images. (User-confirmed.)
- **Promo quote:** hard-coded text `📚✨ Dive into endless stories and enjoy your reading journey today! 🎉` (user-revised from the original reference). (User-confirmed.)
- **Ornament corners:** inline SVG, single component rotated/flipped at 4 corners. (User-confirmed.)
- **Layout flow:** static fit-screen, no scroll, CTA fixed at bottom. (User-confirmed.)
- **Letter:** `K` (skip `J`). (User choice.)
- **Stylesheet:** dedicated `SearchCardView.module.scss` — no reuse of `DefaultView.module.scss`.
- **Clipboard pattern:** same `navigator.clipboard` → `execCommand` fallback as A-I, inlined.
