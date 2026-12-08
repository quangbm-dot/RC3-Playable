# Format I — Whisper Card View Design

**Date:** 2026-05-27
**Author:** brainstormed via Claude Code
**Status:** approved by user, pending implementation plan

## Goal

Add a new playable type **Format I** to the Red Chapters playable app: a single-story reader with a card-style layout featuring a blurred cover background, a gradient hero card (with cover thumbnail + story title + "Hot Search" tag), and an internally-scrollable content card showing the full story chapters with a "Shock!!" badge. CTA pill `KEEP READING` is pinned to the bottom.

The layout is inspired by the WhisperFM-style reference screenshot supplied by the user but uses dynamic `data.appName` / `data.appIcon` rather than hard-coded brand text.

## Non-goals

- No new story data, asset pipeline, or CSV automation changes.
- No changes to Formats A–H.
- No support for the Type E "rotating cover deck" — Format I renders ONE story (the active `CurrentStory` from `data.ts`).
- No new shared hooks/utilities — Format I follows the existing per-view inline pattern used by A/B/G/H. Chapter parsing and clipboard logic are copied inline, not refactored.

## User-visible behavior

1. Page loads with the story cover (`story.image`) as a fullscreen blurred background + dark overlay. Foreground content sits on top.
2. Top of screen: a small row showing `data.appIcon` + `data.appName` (white text).
3. Below the header: a hero card with a purple→pink gradient. The hero card shows the story cover thumbnail on the right and `story.name` plus a frosted-glass pill `🔥 Hot Search` on the left.
4. Below the hero card: a white content card with rounded corners and a `Shock!!` gradient badge anchored to its top-right corner. The chapter text scrolls **inside** this card (internal `overflow-y: auto`, hidden scrollbar); the hero card and CTA do not move while the user scrolls.
5. A scroll hint hand image is shown overlaid on the bottom-right of the content card until the user scrolls inside it for the first time, then it fades out and does not reappear.
6. CTA pill `KEEP READING` (green `#20C45A`) is pinned to the bottom and pulses (`ctaPulse` 1.6s). Visible from page load (no delayed-CTA gating — that is G/H's pattern, not I's).
7. As the user scrolls chapters in the content card, an `IntersectionObserver` updates `codeToCopyRef.current` to the in-view chapter's `data` (the `storyDataInApp` slug). On CTA click: copy `codeToCopyRef.current` to clipboard (with `execCommand` fallback) and call `onCallToAction()`.
8. When `CONFIGS.Dev.isDebug === true`, a fixed top-right debug panel shows the current clipboard value and allows the tester to override it (identical UX to LightHView's debug panel).

## Architecture

### New files

| File                                          | Notes                                                                                          |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `src/components/WhisperView.tsx`              | Exports `WhisperView`. Props: `{ data, story, onBack, onCallToAction }` (matches A/B/G/H).     |
| `src/components/WhisperView.module.scss`      | All Format-I-specific styles. No shared stylesheet reuse.                                      |

`WhisperView` does NOT reuse `DefaultView.module.scss` because the layout is structurally different (sticky hero card + internal-scroll content card vs. full-page scroll hero).

### Files to modify (per CLAUDE.md "adding a new Type" recipe)

| File                                       | Change                                                                                                            |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `src/App.tsx`                              | Extend type union `'A' \| ... \| 'H'` → `'A' \| ... \| 'H' \| 'I'`                                                |
| `src/components/StorySelection.tsx`        | Same union extension                                                                                              |
| `src/components/StoryView.tsx`             | Same union extension + import `WhisperView` + `if (type === "I") return <WhisperView data={data} story={story} onBack={onBack} onCallToAction={onCallToAction} />` |
| `src/components/DevPreviewPanel.tsx`       | Same union extension + `'I'` in `TYPES` array + `I: 'I · Whisper'` in `TYPE_LABELS`                              |
| `src/data/configs.ts`                      | Same union extension + extend the `playableType` JSDoc with `'I' = whisper card single-story (WhisperView)`       |

### Imports needed in `WhisperView.tsx`

```ts
import type { AppData, Story } from "../types";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo, useRef, useEffect } from "react";
import clsx from "clsx";
import styles from "./WhisperView.module.scss";
import tutorialImg from "../assets/cover/tutorial.png";
import { RichText } from "./RichText";
import { CONFIGS } from "../data/configs";
```

## Layout (DOM structure)

```
<div class="root">                                  // full viewport, position: relative
  <div class="bgBlur" />                            // story.image blurred + dark overlay, fixed inset:0, z:-1

  <div class="container">                           // max-width: 820px, mx auto, flex column
    <header class="topBar">                         // appIcon + appName
      <img src={data.appIcon} />
      <span>{data.appName}</span>
    </header>

    <section class="heroCard">                      // gradient purple→pink, rounded, NOT sticky-scroll
      <div class="heroLeft">
        <h1 class="heroTitle">{story.name}</h1>
        <span class="hotTag">🔥 Hot Search</span>
      </div>
      <img class="heroCover" src={story.image} />
    </section>

    <section class="contentCard">                   // white card, overflow-y:auto inside
      <span class="shockBadge">Shock!!</span>       // absolute top:-10px right:12px
      <div class="contentScroll" ref={scrollRef}>   // the only scrollable element
        {chapters.map(...)}                         // <article ref={chapterRefs[i]}>...</article>
      </div>
      <AnimatePresence>{!hasInteracted && <img class="handHint" src={tutorialImg}/>}</AnimatePresence>
    </section>

    <div class="ctaWrap">                           // fixed bottom, gradient fade up
      <button class="ctaButton" onClick={handleCallToAction}>KEEP READING</button>
    </div>

    {CONFIGS.Dev.isDebug && <DebugPanel />}         // copy from LightHView verbatim
  </div>
</div>
```

## Styling (`WhisperView.module.scss`)

### Visual tokens

```scss
$grad-hero: linear-gradient(135deg, #5B2A86 0%, #C946A0 100%);
$grad-shock: linear-gradient(135deg, #FF4FA1 0%, #C946A0 100%);
$cta-green: #20C45A;
$cta-green-dark: #16A047;
$card-bg: #FFFFFF;
$radius-card: 16px;
$radius-pill: 999px;
$container-max: 820px;
```

### Key classes

| Class            | Notes                                                                                                                      |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `.bgBlur`        | `position: fixed; inset: 0; z-index: 0;` Inner `<img>` sized 100%/100%, `object-fit: cover; filter: blur(40px); transform: scale(1.1);`. Overlay child div with `background: rgba(0,0,0,0.55); position: absolute; inset: 0;`. |
| `.container`     | `position: relative; z-index: 1; max-width: 820px; margin: 0 auto; min-height: 100vh; padding: 16px 16px 120px; display: flex; flex-direction: column; gap: 12px;` |
| `.topBar`        | `display: flex; align-items: center; gap: 8px; color: #fff;` icon 32×32 rounded 8px, appName 14px semibold |
| `.heroCard`      | `background: $grad-hero; border-radius: 16px; padding: 20px; display: flex; gap: 12px; align-items: center; min-height: 140px; box-shadow: 0 8px 24px rgba(0,0,0,0.35);` |
| `.heroLeft`      | `flex: 1 1 auto; display: flex; flex-direction: column; gap: 10px;` |
| `.heroTitle`     | `font-size: 26px; line-height: 1.15; font-weight: 800; color: #fff; margin: 0;` (responsive 740+ → 32px) |
| `.hotTag`        | inline-flex pill, `background: rgba(255,255,255,0.18); backdrop-filter: blur(8px); padding: 4px 10px; border-radius: 999px; color: #fff; font-size: 13px; font-weight: 600; align-self: flex-start; gap: 4px;` (the 🔥 is inline text) |
| `.heroCover`     | `width: 96px; height: 128px; object-fit: cover; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.4); flex: 0 0 auto;` (responsive 740+ → 120×160) |
| `.contentCard`   | `position: relative; background: #fff; border-radius: 16px; padding: 16px; box-shadow: 0 10px 30px rgba(0,0,0,0.25); flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column;` |
| `.shockBadge`    | `position: absolute; top: -10px; right: 12px; background: $grad-shock; color: #fff; font-size: 11px; font-weight: 800; letter-spacing: 0.5px; padding: 5px 10px; border-radius: 999px; box-shadow: 0 4px 12px rgba(201,70,160,0.45);` text content `Shock!!`. |
| `.contentScroll` | `overflow-y: auto; flex: 1 1 auto; min-height: 320px; max-height: calc(100vh - 380px); padding-right: 4px; scrollbar-width: none;` + `&::-webkit-scrollbar { display: none; }`. Chapter text 16px/1.5 #1c1c1e, `text-align: justify`. |
| `.handHint`      | `position: absolute; bottom: 12px; right: 12px; width: 44px; pointer-events: none;` simple fade animation via framer-motion. |
| `.ctaWrap`       | `position: fixed; bottom: 0; left: 0; right: 0; padding: 12px 16px 20px; background: linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 100%); z-index: 5; display: flex; justify-content: center;` |
| `.ctaButton`     | `background: linear-gradient(180deg, #2EE26A 0%, #16A047 100%); color: #fff; font-size: 18px; font-weight: 800; letter-spacing: 0.5px; padding: 14px 36px; border-radius: 999px; box-shadow: 0 6px 18px rgba(32,196,90,0.5); animation: ctaPulse 1.6s ease-in-out infinite;` |

### Keyframes

```scss
@keyframes ctaPulse {
  0%, 100% { transform: scale(1); }
  50%      { transform: scale(1.04); }
}
```

### Responsive

```scss
@media (min-width: 740px) {
  .heroTitle { font-size: 32px; }
  .heroCover { width: 120px; height: 160px; }
  .contentScroll { max-height: calc(100vh - 420px); font-size: 17px; }
  .ctaButton { font-size: 20px; padding: 16px 48px; }
}
```

## Implementation pattern

### State / refs

```ts
const [hasInteracted, setHasInteracted] = useState(false);
const codeToCopyRef = useRef<string>("");
const chapterRefs = useRef<(HTMLElement | null)[]>([]);
const scrollRef = useRef<HTMLDivElement | null>(null);
const [inputValue, setInputValue] = useState("");          // debug panel
const [confirmedCode, setConfirmedCode] = useState("");    // debug panel
```

### Chapter parsing

Copy the `useMemo` block from `LightHView.tsx` lines ~106-144 verbatim — it handles both the modern `chapterHeaders + contentEachChapter` schema and the legacy `chapter1..N` schema, and pulls `storyDataInApp` per chapter.

Also copy the local helper `toRoman(num: number): string` from `LightHView.tsx` lines ~27-41 — it's defined as a top-level function in the file (not exported from a shared module) and is used by the legacy-schema branch of the `useMemo` to label chapters `CHAPTER I`, `CHAPTER II`, etc.

### Internal-scroll IntersectionObserver

Same observer as LightHView but `root: scrollRef.current` instead of `null`, so it observes intersections within the scrolling content card, not the viewport.

```ts
useEffect(() => {
  if (!scrollRef.current) return;
  if (chapters.length > 0 && !codeToCopyRef.current) {
    codeToCopyRef.current = chapters[0].data;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const i = chapterRefs.current.findIndex((r) => r === entry.target);
          if (i !== -1 && chapters[i]?.data) {
            codeToCopyRef.current = chapters[i].data;
          }
        }
      });
    },
    { root: scrollRef.current, rootMargin: "-20% 0px -60% 0px", threshold: 0 }
  );
  chapterRefs.current.forEach((r) => r && observer.observe(r));
  return () => chapterRefs.current.forEach((r) => r && observer.unobserve(r));
}, [chapters]);
```

### Scroll-hint dismissal

```ts
const handleScroll = () => {
  if (!hasInteracted) setHasInteracted(true);
};
// attach via onScroll prop on .contentScroll
```

No threshold needed — any scroll movement inside the content card dismisses the hint. (G/H use a 6px threshold because they hook `useScroll` on `window` and want to ignore inertial jitter; here `onScroll` only fires on actual scroll events on the inner element, so jitter is not an issue.)

### CTA click handler

Copy `handleCallToAction` from `LightHView.tsx` lines ~185-213 verbatim (clipboard + execCommand fallback + try/catch/finally + `onCallToAction()` in `finally`).

### Debug panel

Copy the whole `{CONFIGS.Dev.isDebug && (<div className="fixed top-20 right-4 ...">...)}` block from `LightHView.tsx` lines ~224-264 verbatim, including the `inputValue` / `confirmedCode` state and `handleConfirmCode` / `handleClearCode` handlers. This is required by QA per CLAUDE.md.

## Wiring details

### `configs.ts`

```ts
playableType: 'D' as 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I',
```

JSDoc for `playableType` gets a trailing clause: `, 'I' = whisper card single-story w/ blurred cover bg (WhisperView)`.

### `StoryView.tsx`

```ts
import { WhisperView } from "./WhisperView";
// ...
typeOverride?: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I';
// ...
if (type === "I") {
  return <WhisperView data={data} story={story} onBack={onBack} onCallToAction={onCallToAction} />;
}
```

### `DevPreviewPanel.tsx`

```ts
type PlayableType = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I';
const TYPES: PlayableType[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];
const TYPE_LABELS: Record<PlayableType, string> = {
  // ...existing...
  I: 'I · Whisper',
};
```

The existing `grid-cols-4` layout (4 cols × 2 rows for A–H) becomes 4 cols × 3 rows (with I on row 3 alone). Acceptable — no grid change needed.

### `App.tsx` and `StorySelection.tsx`

Extend any `PlayableType` union or prop typings to include `'I'`. No behavioral change.

## Testing checklist

Manual test in the dev preview panel (toggle to **I · Whisper**):

- [ ] Page background shows the story cover blurred + dark overlay; no harsh edges visible.
- [ ] Top bar shows `data.appIcon` + `data.appName` (white text, readable on overlay).
- [ ] Hero card: gradient purple→pink visible, `story.name` left, `🔥 Hot Search` pill below title, cover thumbnail on right.
- [ ] Content card: white background, `Shock!!` badge top-right (anchored, not overflowing).
- [ ] Hand hint visible on initial render, fades away after first scroll inside the content card, does not reappear.
- [ ] Scrolling the content card scrolls **only the content**; hero card and CTA stay put.
- [ ] CTA pill `KEEP READING` pulses (1.6s) and is visible from page load.
- [ ] Tap CTA → clipboard contains `chapters[currentInView].data` AND `onCallToAction()` was invoked.
- [ ] With `CONFIGS.Dev.isDebug = true`: debug panel appears top-right; override flow works; clipboard uses override value.
- [ ] Responsive: on a ≥740px width preview, hero scales (32px title, 120×160 cover), CTA larger, content readable.
- [ ] Switching back to A/B/G/H from the dev panel still works (no global state pollution from I).
- [ ] `tsc -b` passes; `npm run build` succeeds.

## Risks / open questions

- **Content card max-height math:** `calc(100vh - 380px)` is a rough fit for a 414×896 phone (the playable target). On very short phones (e.g., 100vh = 568px, iPhone SE), the content may compress below the 320px min-height and force outer scroll. Plan: during implementation, test on a small viewport (`@media (max-height: 700px)` adjustment if needed, mirroring conventions in other views).
- **Hot Search emoji rendering:** the 🔥 emoji renders differently per OS. Acceptable for a playable ad and confirmed by user. If a future request needs pixel-perfect cross-device, swap to inline SVG.
- **Backdrop-filter on older webviews:** `backdrop-filter: blur(8px)` on `.hotTag` may not be supported in old IAB MRAID webviews. Fallback: a slightly more opaque `rgba(255,255,255,0.28)` already looks fine without blur, so degradation is graceful.
- **No git in workspace:** spec saved but cannot be committed via `git` from here. User can commit later if desired.

## Decisions log

- **Data source:** single story from active `CurrentStory` (`data.ts`) — same as A/B/C/D/G/H. (User-confirmed.)
- **Content scroll:** internal scroll inside the content card, with sticky hero + sticky CTA. (User-confirmed.)
- **Page BG:** `story.image` blurred + dark overlay (full viewport, fixed). (User-confirmed.)
- **Brand strings:** dynamic — `data.appName` + `data.appIcon`. No hardcoded "WhisperFM". (User-confirmed.)
- **Hero subtitle:** replaced author name with `🔥 Hot Search` frosted pill. (User-confirmed.)
- **Badge text:** `Shock!!` (was `FEATURED HIT` in reference). (User-confirmed.)
- **Flame icon:** inline emoji `🔥`. (User-confirmed.)
- **CTA gating:** no delayed-CTA pattern — CTA visible from load. (Distinct from G/H.)
- **Stylesheet:** dedicated `WhisperView.module.scss` (layout differs structurally from A/B; no shared module).
- **No new shared hooks:** chapter parsing and clipboard logic are inlined per existing project convention.
