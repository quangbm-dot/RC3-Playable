# Format L — Header-Banner Reader Design

**Date:** 2026-07-09
**Author:** brainstormed via Claude Code
**Status:** proposed — awaiting user review

## Goal

Add a new playable type **Format L** to the Red Chapters playable app: a light-background
single-story reader whose distinguishing feature is a **static header banner** at the very top
using the pre-composed `<slug>-header.png` image, with the ready-made `rc3-icon.png` "Red" logo
overlaid in a corner. The story text scrolls underneath the banner on a white background and ends
in the standard red "Keep Reading" CTA pill.

Format L is the next free letter after K — the union becomes `... | 'K' | 'L'`.

## Non-goals

- No changes to Formats A–K.
- No scroll-collapsing hero — the header is a fixed-height static banner (unlike G/H).
- No new clipboard code — reuse `useStoryTracker`.
- No hard-coded badge text — `rc3-icon.png` is the complete logo lockup and is shown as-is.
- No new automation / CSV changes — Format L reads the single `CurrentStory` like A–D/G–I.

## User-visible behavior (matches the reference mockup)

1. **Header banner** (top): the current story's `<slug>-header.png` shown full container width,
   uncropped (`width:100%; height:auto`), on the white page. The banner already contains the cover
   art + gold title.
2. **App logo overlay**: `rc3-icon.png` (the horizontal red "Red" logo lockup) positioned over the
   banner's top-left corner at a small fixed size (~110px wide), so the banner reads as an in-app
   promo. A subtle transparent-to-dark gradient scrim sits behind the logo only if needed for
   legibility.
3. **Story body**: white background, dark text, rendered with the existing `RichText` component and
   the shared chapter model. Chapters use the same `==========` divider convention as the other
   readers.
4. **CTA**: red pill "Keep Reading" with the standard `ctaPulse` animation, placed after the text.
   Sticky at the bottom of the viewport following `webResponsiveStyle` placement (same as Type H).
5. On CTA tap: `useStoryTracker.handleCallToAction()` copies the tracked chapter code
   (`story.storyDataInApp[i]`) to the clipboard via the canonical clipboard→execCommand fallback,
   then calls `onCallToAction()`.
6. When `CONFIGS.Dev.isShowDebugClipBoard === true`, show the standard debug clipboard panel
   (top-right, identical to A–K).

## Architecture

### New files

| File                                     | Notes                                                                                              |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `src/components/DefaultLView.tsx`        | Exports `DefaultLView`. Props: `{ data, story, onBack, onCallToAction }`. `onBack` accepted, unused. |
| `src/components/DefaultLView.module.scss`| Banner + logo-overlay styles. Reuses `DefaultView.module.scss` for the body/text where practical.   |

### Files to modify

| File                                  | Change                                                                                                       |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `src/types.ts`                        | Add optional `headerImage?: string` to `Story`; add optional `headerImg?: string` to `StoryPath`.            |
| `src/data/data.ts`                    | `import Header from "../assets/cover/the-stolen-designer-header.png"` and set `headerImg: Header`.            |
| `src/data/AppData.ts`                 | Pass `headerImage: CurrentStory.headerImg` into the story object.                                             |
| `src/App.tsx`                         | Extend `PlayableType` union `... \| 'K'` → `... \| 'K' \| 'L'`.                                              |
| `src/components/StorySelection.tsx`   | Same union extension.                                                                                         |
| `src/components/StoryView.tsx`        | Same union extension + import `DefaultLView` + `if (type === "L") return <DefaultLView ... />`.               |
| `src/components/DevPreviewPanel.tsx`  | Same union extension + `'L'` in `TYPES` + `L: 'L · Header Reader'` in `TYPE_LABELS`.                          |
| `src/data/configs.ts`                 | Same union extension + extend the `playableType` JSDoc with `'L' = header-banner reader (DefaultLView)`.      |

### Asset imports inside `DefaultLView.tsx`

- `rc3-icon.png` imported directly: `import brandLogo from "../assets/cover/rc3-icon.png"` (same
  pattern `HomeFormatView` uses for its icon).
- Header image read from `story.headerImage` (wired via the data pipeline above). Fallback to
  `story.image` if `headerImage` is absent, so the view never renders a broken banner.

## Layout (DOM structure)

```
<div class="root">                                   // white BG, min-h-screen, fadeIn
  {Dev.isShowDebugClipBoard && <DebugPanel />}        // top-right (copy verbatim from LightHView)

  <div class="banner">                                // full container width, position:relative
    <img class="bannerImg" src={headerImage} />       // width:100%, height:auto, uncropped
    <img class="brandLogo" src={brandLogo} />         // absolute top-left, ~110px wide
  </div>

  <div class="container">                             // max-width 820px, centered, reader padding
    {chapters.map((c, i) => (
      <section ref={chapterRefs[i]}>
        {isShowChapterText && <ChapterHeader />}       // honor CONFIGS.Story.isShowChapterText
        <RichText text={c.body} />
        <div class="divider">==========</div>          // between chapters, same as other readers
      </section>
    ))}
  </div>

  <CTA class="ctaPill" onClick={handleCallToAction}>   // red pill, ctaPulse, sticky bottom
    Keep Reading
  </CTA>
</div>
```

## Reused logic

- `useStoryTracker(story, onCallToAction)` → `{ chapters, chapterRefs, handleCallToAction, handleUserInteraction }`.
- `openLinkApp()` is NOT imported here — it's invoked through the `onCallToAction` prop, per project convention.
- Debug panel gated by `CONFIGS.Dev.isShowDebugClipBoard`, copied from `LightHView`.

## Verification

- `./node_modules/.bin/tsc -b` type-checks clean.
- `npm run dev`, toggle to Type L via `DevPreviewPanel`: banner renders uncropped, `rc3-icon`
  overlays the corner, text scrolls, CTA pulses, clipboard writes the chapter code on tap
  (verify with `CONFIGS.Dev.isShowDebugClipBoard = true`).
