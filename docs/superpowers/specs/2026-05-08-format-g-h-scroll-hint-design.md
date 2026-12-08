# Format G & H — Scroll Hint + Delayed CTA Design

**Date:** 2026-05-08
**Author:** brainstormed via Claude Code
**Status:** approved by user, pending implementation plan

## Goal

Add two new playable types to the Red Chapters playable app:

- **Format G** — clone of Format A (`DefaultViewe.tsx`, dark mode reader) with a scroll-to-read tutorial overlay and a CTA button that is hidden until the user starts scrolling.
- **Format H** — clone of Format B (`LightView.tsx`, light/white mode reader) with the same two additions.

The intent: encourage the user to scroll the story content first (engagement) before showing the install CTA. Format D already established this scroll-hint pattern; G/H reuse it on top of A/B.

## Non-goals

- No changes to Format A or Format B themselves.
- No new clipboard / chapter-observer logic — reuse the existing logic from A/B verbatim.
- No changes to the data model, asset pipeline, or CSV automation.
- No tablet/desktop-specific layout changes beyond what A/B already do.

## User-visible behavior

1. User opens the playable. The cover hero (50vh) renders, chapters render below.
2. CTA button "CONTINUE READING" is **not visible**.
3. A scroll hint overlay is centered in the lower half of the screen: a `tutorial.png` hand image plus the label "Scroll to read".
4. As soon as the user scrolls more than 6px:
   - The scroll hint fades out (~0.3s).
   - The CTA button fades in (~0.3s, opacity only).
5. From that point on, scroll behavior, chapter rendering, clipboard observer, and CTA click handling are identical to Format A (for G) and Format B (for H).
6. Scrolling back to top does NOT bring the hint back; once dismissed, it stays dismissed for the session.

The 6px threshold matches Format D's existing `hasInteracted` threshold for consistency.

## Architecture

### New files

| File                                            | Source                | Notes                                                               |
| ----------------------------------------------- | --------------------- | ------------------------------------------------------------------- |
| `src/components/DefaultGView.tsx`               | `DefaultViewe.tsx`    | Exports `DefaultGView`. Adds scroll-hint state and CTA gating.      |
| `src/components/LightHView.tsx`                 | `LightView.tsx`       | Exports `LightHView`. Same additions, light theme.                  |

Both new files reuse the existing `DefaultView.module.scss` (the same stylesheet A and B already share) — no new SCSS module file.

### SCSS additions

Add three classes to `src/components/DefaultView.module.scss`, copied from `ReaderAppView.module.scss`:

- `.scrollHint` — fixed-position overlay container, centered horizontally, anchored above the CTA area
- `.scrollHintImg` — sized hand image
- `.scrollHintLabel` — label text style

If the source classes in `ReaderAppView.module.scss` use SCSS variables or nested selectors that depend on D's other styles, those resolved values are inlined into the copies in `DefaultView.module.scss`.

### Files to modify (per CLAUDE.md "adding a new Type" recipe)

| File                                       | Change                                                                                          |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| `src/App.tsx`                              | Extend `playableType` union `'A'\|...\|'F'` → `'A'\|...\|'F'\|'G'\|'H'`                         |
| `src/components/StorySelection.tsx`        | Same union extension                                                                            |
| `src/components/StoryView.tsx`             | Same union extension + add `if (type === "G") return <DefaultGView ... />` and the same for H   |
| `src/components/DevPreviewPanel.tsx`       | Same union extension + add "G", "H" to `TYPES` array and `TYPE_LABELS` record                   |
| `src/data/configs.ts`                      | Same union extension + update the JSDoc next to `playableType`                                  |

### Imports added to G and H

```ts
import { AnimatePresence } from "framer-motion"; // already importing motion
import tutorialImg from "../assets/cover/tutorial.png";
```

(`tutorial.png` already exists at this path — used by Format D.)

## Implementation pattern (applies to both G and H)

### State

```ts
const [hasInteracted, setHasInteracted] = useState(false);
```

### Hook into existing scroll listener

The existing `useMotionValueEvent(scrollY, "change", ...)` callback in A/B already fires on every scroll. Extend it:

```ts
useMotionValueEvent(scrollY, "change", (latest) => {
  if (latest > 6 && !hasInteracted) setHasInteracted(true);
  // ...keep existing setHeaderImage / setStoryTitleImage logic unchanged
});
```

No new effect or listener — reuse the existing one.

### Scroll hint JSX (placed near the end of the return, before or after the CTA)

```tsx
<AnimatePresence>
  {!hasInteracted && (
    <motion.div
      className={styles.scrollHint}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      aria-hidden="true"
    >
      <img src={tutorialImg} alt="" className={styles.scrollHintImg} />
      <div className={styles.scrollHintLabel}>Scroll to read</div>
    </motion.div>
  )}
</AnimatePresence>
```

### Gate the existing CTA block

Wrap the existing CTA `<motion.div className={styles.CTA_Button}>...` block in `AnimatePresence`:

```tsx
<AnimatePresence>
  {hasInteracted && (
    <motion.div
      className={clsx(styles.CTA_Button, /* existing classes */)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      /* existing style + onClick */
    >
      {/* existing inner content unchanged */}
    </motion.div>
  )}
</AnimatePresence>
```

The inner CTA `onClick={handleCallToAction}` and all label / styling stay identical.

## Testing checklist

Manual test in the dev preview panel (toggle to G, then H):

- [ ] On load: cover hero visible, hint visible, CTA hidden.
- [ ] Scroll a tiny bit (< 6px no-op, ≥ ~7px triggers): hint fades out, CTA fades in.
- [ ] Hint does not reappear when scrolling back to top.
- [ ] Existing A/B features still work: header image swaps at 400px, ribbon scales, debug clipboard panel works, CTA click triggers clipboard copy + `onCallToAction()`.
- [ ] Light/dark theming: G is dark (matches A), H is light/white (matches B).
- [ ] No console errors.
- [ ] `npm run build` succeeds; `tsc -b` passes.

## Risks / open questions

- **Hint position vs. cover hero:** A/B render the cover hero as a fixed-position element on top half. The scroll hint uses `position: fixed` (per D's pattern), so layering depends on `z-index`. Plan: set hint `z-index` higher than cover hero (which is `z-10` in A/B). Resolve during implementation if visual conflict.
- **Layout in V18 mode for G:** Format A has a `CONFIGS.Layout.V18_Layout.isUse` branch that removes the half-cover hero. The scroll hint pattern still applies (the trigger is just any scroll), so no special-case needed — but verify visually during testing.
- **No git in this workspace:** the spec is saved but cannot be committed via `git`. The user can commit later from a git-enabled checkout if desired.

## Decisions log

- **Scroll threshold:** > 6px (matches Format D for visual consistency).
- **Hint position/text:** identical to Format D — `tutorial.png` + "Scroll to read", centered lower area.
- **CTA reveal animation:** simple opacity 0 → 1, duration 0.3s. No vertical translation.
- **File names:** `DefaultGView.tsx` / `LightHView.tsx` (user-confirmed).
- **Stylesheet:** reuse `DefaultView.module.scss`, add the three `.scrollHint*` classes there (don't cross-import from `ReaderAppView.module.scss`).
