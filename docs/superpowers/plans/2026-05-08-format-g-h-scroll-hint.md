# Format G & H Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Format G (clone of A, dark) and Format H (clone of B, light) — both with a "Scroll to read" tutorial overlay and a CTA that appears only after the user starts scrolling.

**Architecture:** Two new view components under `src/components/`, reusing the existing `DefaultView.module.scss` stylesheet. Three new SCSS classes (`.scrollHint`, `.scrollHintImg`, `.scrollHintLabel`) copied from `ReaderAppView.module.scss`. The existing `useMotionValueEvent(scrollY, ...)` hook in A/B is extended with one extra line to flip a `hasInteracted` state. Five plumbing files are updated to register the new types in the `PlayableType` union.

**Tech Stack:** React 18 + TypeScript + Vite, framer-motion (`motion`, `AnimatePresence`, `useMotionValueEvent`, `useScroll`, `useTransform`, `useSpring`), CSS Modules + Tailwind, clsx.

**Repo notes:**
- Working directory: `red-chapters-playable/` (run all `npm` and `tsc` commands from there).
- This workspace is **not a git repo** — skip every `git add` / `git commit` step. Each task lists a "Commit" step for posterity; treat it as a checkpoint marker only.
- No test framework. Verification is `tsc` for types + `npm run dev` + manual visual check via the in-app `DevPreviewPanel` (toggle to G or H in the top-left dev panel).

**Spec:** `docs/superpowers/specs/2026-05-08-format-g-h-scroll-hint-design.md`

---

## File map

**Create:**
- `red-chapters-playable/src/components/DefaultGView.tsx`
- `red-chapters-playable/src/components/LightHView.tsx`

**Modify:**
- `red-chapters-playable/src/components/DefaultView.module.scss` (append 3 new classes + 2 keyframes)
- `red-chapters-playable/src/App.tsx:10` (PlayableType union)
- `red-chapters-playable/src/components/StoryView.tsx:6-19,32-48` (imports + typeOverride union + routes)
- `red-chapters-playable/src/components/StorySelection.tsx:14` (typeOverride union)
- `red-chapters-playable/src/components/DevPreviewPanel.tsx:3,15-23` (PlayableType union + TYPES + TYPE_LABELS)
- `red-chapters-playable/src/data/configs.ts:18-20` (JSDoc + playableType union)

---

## Task 1 — Add scroll-hint styles to `DefaultView.module.scss`

**Files:**
- Modify: `red-chapters-playable/src/components/DefaultView.module.scss` (append at end of file, after the existing `.CTA_btns_inner` block at line ~119)

These three classes + two keyframes are copied verbatim from `ReaderAppView.module.scss:328-369` so G and H render the hint identically to Format D.

- [ ] **Step 1: Open the file and append the new block at the end**

Append exactly the following to the bottom of `red-chapters-playable/src/components/DefaultView.module.scss`:

```scss

/* Scroll hint — copied from ReaderAppView.module.scss for Formats G & H */
@keyframes scrollHandBob {
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(40px); }
}
@keyframes scrollHandFade {
  0%, 100% { opacity: 0.55; }
  50%      { opacity: 1; }
}

.scrollHint {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 70;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.scrollHintImg {
  width: 110px;
  height: auto;
  object-fit: contain;
  filter: drop-shadow(0 6px 14px rgba(0, 0, 0, 0.55));
  animation: scrollHandBob 2.2s ease-in-out infinite,
             scrollHandFade 2.2s ease-in-out infinite;
}
.scrollHintLabel {
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #FFFFFF;
  text-shadow: 0 2px 6px rgba(0, 0, 0, 0.7);
}

@media (min-width: 740px) {
  .scrollHintImg { width: 150px; }
  .scrollHintLabel { font-size: 18px; }
}
```

- [ ] **Step 2: Verify SCSS still compiles**

From `red-chapters-playable/`:

```bash
./node_modules/.bin/tsc -b
```

Expected: no errors. (`tsc -b` doesn't compile SCSS but verifies the TS project still builds — SCSS errors will surface in step 5 of Task 5 when running `npm run build`.)

- [ ] **Step 3: Commit (skip — non-git workspace)**

Marker only.

---

## Task 2 — Create `DefaultGView.tsx` (Format G)

**Files:**
- Create: `red-chapters-playable/src/components/DefaultGView.tsx`

This file is `DefaultViewe.tsx` (Format A) with three additions:
1. New imports: `AnimatePresence` from `framer-motion`, `tutorialImg` from the cover assets.
2. New state: `hasInteracted`, set to `true` once `scrollY > 6`.
3. JSX additions: a fading scroll-hint overlay (visible while `!hasInteracted`) and the existing CTA wrapped in `AnimatePresence` so it only appears after `hasInteracted`.

The component is exported as `DefaultGView`.

- [ ] **Step 1: Create the file with the full content below**

Create `red-chapters-playable/src/components/DefaultGView.tsx` with this content:

```tsx
import type { AppData, Story } from "../types";
import {
  AnimatePresence,
  motion,
  useTransform,
  useScroll,
  useSpring,
  useMotionValueEvent,
} from "framer-motion";
import "../styles/animations.css";
import { CONFIGS } from "../data/configs";
import { useState, useMemo, useRef, useEffect } from "react";
import clsx from "clsx";
import styles from "./DefaultView.module.scss";
import tutorialImg from "../assets/cover/tutorial.png";

interface DefaultGViewProps {
  data: AppData;
  story: Story;
  onBack: () => void;
  onCallToAction: () => void;
}

function toRoman(num: number): string {
  const pairs: Array<[number, string]> = [
    [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
    [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
  ];
  let n = Math.max(1, Math.floor(num));
  let out = "";
  for (const [val, sym] of pairs) {
    while (n >= val) {
      out += sym;
      n -= val;
    }
  }
  return out;
}

export function DefaultGView({
  data,
  story,
  onBack,
  onCallToAction,
}: DefaultGViewProps) {
  const [headerImage, setHeaderImage] = useState(story.image);
  const [storyTitleImage, setStoryTitleImage] = useState<"visible" | "hidden">("visible");
  const [hasInteracted, setHasInteracted] = useState(false);
  const { scrollY } = useScroll();

  const codeToCopyRef = useRef<string>("");
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);

  const [inputValue, setInputValue] = useState("");
  const [confirmedCode, setConfirmedCode] = useState("");

  const handleConfirmCode = () => {
    if (inputValue.trim() !== "") {
      codeToCopyRef.current = inputValue;
      setConfirmedCode(inputValue);
    }
  };

  const handleClearCode = () => {
    setInputValue("");
    setConfirmedCode("");
    codeToCopyRef.current = "";
  };

  let wrapperClassList: string = "";
  let textColorClassList: string = "";
  let pagePaddingTop = CONFIGS.Layout.halfCoverBook.isUse ? "pt-[50vh]" : "pt-[30vh]";
  let CTAButtonOverlay = `from-black/100 via-black/80 to-black/10`;

  useMotionValueEvent(scrollY, "change", (latest) => {
    if (latest > 6 && !hasInteracted) setHasInteracted(true);
    if (latest >= 400) {
      setHeaderImage(story.titleImage);
      setStoryTitleImage("hidden");
    } else {
      setHeaderImage(story.image);
      setStoryTitleImage("visible");
    }
  });

  const rawHeight = useTransform(scrollY, [0, 400], ["50vh", "10vh"]);
  const smoothHeight = useSpring(rawHeight, { damping: 20, stiffness: 100 });
  const scale = useSpring(useTransform(scrollY, [0, 200], [1, 1]), {
    damping: 20,
    stiffness: 100,
  });

  const titleOpacity = useTransform(scrollY, [0, 100], [1, 0]);
  const titleY = useTransform(scrollY, [0, 100], [0, -20]);

  if (CONFIGS.Layout.V10_Layout.isUse) {
    // giữ nguyên, nếu sau này cần set thêm
  }

  if (CONFIGS.Layout.Options.isUseDarkMode) {
    CONFIGS.Layout.V10_Layout.isUse ? "bg-black" : "light:bg-gray-900";
    textColorClassList = "text-white";
  } else {
    wrapperClassList = "bg-white";
    textColorClassList = "text-gray-800";
    CTAButtonOverlay = `from-white/100 via-white/80 to-white/10`;
  }

  CONFIGS.Layout.halfCoverBook.isUse = true;

  if (CONFIGS.Layout.V18_Layout.isUse) {
    CONFIGS.Layout.halfCoverBook.isUse = false;
    pagePaddingTop = "pt-[0]";
  }

  const progress = useTransform(scrollY, [0, 400], [0, 1]);
  const ribbonScale = useSpring(useTransform(progress, [0, 1], [0.3, 0]), {
    damping: 20,
    stiffness: 100,
  });
  const ribbonX = useSpring(useTransform(progress, [0, 1], [-3, -12]));
  const ribbonY = useSpring(useTransform(progress, [0, 1], [-3, -6]));

  const chapters = useMemo(() => {
    if (story.chapterHeaders && story.contentEachChapter) {
      return story.chapterHeaders.map((header, idx) => {
        let chapterData = "";
        if (story.storyDataInApp) {
          chapterData = Array.isArray(story.storyDataInApp)
            ? story.storyDataInApp[idx]
            : (story.storyDataInApp as any)[`chapter${idx + 1}`];
        }
        return {
          title: header,
          body: story.contentEachChapter![idx] || "",
          data: chapterData || "",
        };
      });
    }

    const entries = Object.entries(story)
      .filter(([k, v]) => /^chapter\d+$/i.test(k) && typeof v === "string" && v.trim().length)
      .sort((a, b) => {
        const na = parseInt(a[0].match(/\d+/)![0], 10);
        const nb = parseInt(b[0].match(/\d+/)![0], 10);
        return na - nb;
      });

    return entries.map(([k, body], idx) => {
      let chapterData = "";
      if (story.storyDataInApp) {
        chapterData = Array.isArray(story.storyDataInApp)
          ? story.storyDataInApp[idx]
          : (story.storyDataInApp as any)[k];
      }
      return {
        title: `CHAPTER ${toRoman(idx + 1)}`,
        body: body as string,
        data: chapterData || "",
      };
    });
  }, [story]);

  useEffect(() => {
    if (chapters.length > 0 && !codeToCopyRef.current) {
      codeToCopyRef.current = chapters[0].data;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const chapterIndex = chapterRefs.current.findIndex(
              (ref) => ref === entry.target
            );

            if (chapterIndex !== -1 && chapters[chapterIndex]?.data) {
              codeToCopyRef.current = chapters[chapterIndex].data;
              console.warn(`StoryDataInApp: `, codeToCopyRef.current);
            }
          }
        });
      },
      {
        root: null,
        rootMargin: "-20% 0px -60% 0px",
        threshold: 0,
      }
    );

    const currentRefs = chapterRefs.current;
    currentRefs.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => {
      currentRefs.forEach((ref) => {
        if (ref) observer.unobserve(ref);
      });
    };
  }, [chapters]);

  const handleCallToAction = async () => {
    const textToCopy = codeToCopyRef.current;

    if (!textToCopy) {
      onCallToAction();
      return;
    }

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(textToCopy);
        console.log("Copy thành công (Cách 1):", textToCopy);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = textToCopy;
        textArea.style.position = "absolute";
        textArea.style.left = "-999999px";
        textArea.style.top = "-999999px";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        const successful = document.execCommand("copy");
        textArea.remove();
        if (successful) {
          console.log("Copy thành công (Cách 2):", textToCopy);
        } else {
          throw new Error("Cả 2 cách copy đều bị Webview chặn!");
        }
      }
    } catch (err) {
      console.warn("Lỗi khi copy ngầm (chấp nhận bỏ qua để user tải game):", err);
    } finally {
      onCallToAction();
    }
  };

  return (
    <motion.div
      className={`min-h-screen w-screen
        ${wrapperClassList}
        ${pagePaddingTop}
        `}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
    >
      {CONFIGS.Dev.isDebug && (
        <div className="fixed top-20 right-4 z-[100] bg-black/80 p-4 rounded-lg border border-yellow-500 shadow-xl w-72">
          <p className="text-yellow-500 text-xs font-bold mb-3 uppercase flex justify-between items-center">
            <span>Tester Debug Tool</span>
          </p>

          <div className="space-y-4">
            <div>
              <label className="text-white text-[10px] block mb-1">Mã SẴN SÀNG COPY:</label>
              <div className="text-green-400 text-xs bg-gray-900 p-2 rounded truncate font-mono border border-gray-700">
                {confirmedCode || "--- Chờ scroll hoặc nhập ---"}
              </div>
            </div>

            <div>
              <label className="text-white text-[10px] block mb-1">Ghi đè mã test:</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Nhập mã..."
                  className="w-full bg-gray-800 text-white text-xs p-2 rounded border border-gray-600 focus:border-yellow-500 outline-none"
                />
                <button
                  onClick={handleConfirmCode}
                  className="bg-yellow-500 hover:bg-yellow-600 text-black text-[10px] font-bold px-3 rounded"
                >
                  XÁC NHẬN
                </button>
              </div>
            </div>

            {confirmedCode && (
              <button
                onClick={handleClearCode}
                className="w-full bg-red-500/20 hover:bg-red-500/40 text-red-400 text-[10px] py-1 rounded border border-red-500/50"
              >
                Hủy ghi đè (Reset)
              </button>
            )}
          </div>
        </div>
      )}

      {/* ===== Nav ===== */}
      {CONFIGS.Layout.Options.isHasNav && (
        <motion.div
          className={"bg-white dark:bg-gray-900 sticky top-0 z-20 shadow-sm"}
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <div className="flex items-center justify-between top-0 left-0 right-0 p-2">
            <div className="flex items-center gap-4">
              <motion.button
                onClick={onBack}
                className="rounded-full bg-black/50 text-white text-xl py-2 px-6 flex items-center gap-2"
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.1 }}
                whileHover={{ scale: 1.05, backgroundColor: "rgba(0, 0, 0, 0.7)" }}
                whileTap={{ scale: 0.95 }}
              >
                ←
              </motion.button>
              <motion.img
                src={data.appIcon}
                alt={data.appName}
                className="h-12 w-12 rounded-xl"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2 }}
              />
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                  {data.appName}
                </h1>
                <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
                  {data.appSubtitle}
                </p>
              </div>
            </div>
          </div>
          <div className="fixed h-[20vh] top-[60px] sm:top-[70px] left-0 right-0 z-9 inset-0 bg-gradient-to-t from-transparent to-white dark:to-gray-900" />
        </motion.div>
      )}

      {CONFIGS.Layout.Options.isUseBgGradient ? (
        <div className="fixed h-[20vh] bottom-0 left-0 right-0 z-9 inset-x-0 bg-gradient-to-t from-white dark:from-gray-900 to-transparent" />
      ) : (
        <div className="fixed h-[20vh] bottom-0 left-0 right-0 z-9 inset-x-0" />
      )}

      {/* ===== Story Banner ===== */}
      {CONFIGS.Layout.Options.isUseBannerMode && (
        <div
          className={clsx(styles.bannerMode)}
          style={{ backgroundImage: `url(${story.titleImage})` }}
        >
          <div className={clsx(styles.overlay)}></div>
        </div>
      )}

      {CONFIGS.Layout.fullCorverBook.isUse && (
        <motion.div
          className={clsx(styles.fullCoverBook)}
          style={{ backgroundImage: `url(${story.image})` }}
        >
          <div className={clsx(styles.overlay)} />
        </motion.div>
      )}

      {/* Story Header Image */}
      {CONFIGS.Layout.halfCoverBook.isUse && (
        <motion.div
          className="fixed top-0 left-0 right-0 z-10 overflow-hidden"
          style={{ height: smoothHeight }}
        >
          <motion.img
            src={headerImage}
            alt={story.name}
            className="h-full w-full object-cover"
            style={{ scale }}
          />

          {CONFIGS.Layout.V10_Layout.isUse && (
            <div className={clsx(styles.storyTitle_Wrap, storyTitleImage)}>
              <motion.img src={story.storyTitle} alt="" className={clsx(styles.storyTitle)} />
            </div>
          )}

          {CONFIGS.Layout.V10_Layout.isUse && (
            <div className={clsx(styles.ribbon_wrap)}>
              <motion.img
                src={story.ribbon}
                alt=""
                className={clsx(styles.ribbon)}
                style={{ scale: ribbonScale, x: ribbonX, y: ribbonY }}
              />
            </div>
          )}

          <div
            className={`absolute inset-0 bg-gradient-to-t 
            ${CONFIGS.Layout.V10_Layout.isUse ? "from-black/100 via-black/10 to-black/30" : "from-black/80 via-black/20 to-black/30"}`}
          />

          <motion.h1
            className="absolute bottom-0 left-0 right-0 text-3xl sm:text-5xl font-semibold text-center my-3 px-4 text-white"
            style={{ opacity: titleOpacity, y: titleY }}
          >
            {story.name}
          </motion.h1>
        </motion.div>
      )}

      {/* ===== Chapter Content ===== */}
      <motion.div
        className={`mx-auto max-w-3xl px-6 pb-40 z-10 pt-10 ${CONFIGS.Layout.fullCorverBook.isUse ? "relative text-white" : ""}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.2 }}
      >
        {CONFIGS.Layout.V10_Layout.isUse && (
          <div className="space-y-4 text-lg sm:text-xl leading-normal text-[#FDDD8E] text-justify mb-6">
            {story.blurb.split("\n").map((paragraph, index) => (
              <motion.p
                key={`blurb-${index}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.3 + index * 0.05 }}
              >
                {paragraph}
              </motion.p>
            ))}
          </div>
        )}

        {chapters.map((ch, ci) => (
          <section
            key={`ch-${ci}`}
            className="w-full pt-12"
            ref={(el) => {
              chapterRefs.current[ci] = el;
            }}
          >
            {CONFIGS.Story.isShowChapterText && ch.title.trim() !== "" && (
              <motion.h2
                className={clsx(
                  "mb-6 text-3xl font-bold dark:text-white",
                  CONFIGS.Layout.fullCorverBook.isUse ? "text-white" : "text-gray-900",
                  CONFIGS.Story.isChapterHasUnderLine ? "underline" : ""
                )}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
              >
                {ch.title}
              </motion.h2>
            )}

            <div
              className={clsx(
                "space-y-4 text-lg sm:text-xl leading-normal text-justify dark:text-gray-200",
                textColorClassList
              )}
            >
              {ch.body.split("\n").map((paragraph, index) => (
                <motion.p
                  key={`ch-${ci}-p-${index}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 + index * 0.05 }}
                >
                  {paragraph}
                </motion.p>
              ))}
            </div>
          </section>
        ))}
      </motion.div>

      {/* ===== Scroll Hint (visible until first scroll) ===== */}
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

      {/* ===== CTA Button (appears after first scroll) ===== */}
      <AnimatePresence>
        {hasInteracted && (
          <motion.div
            className={clsx(
              styles.CTA_Button,
              "fixed bottom-0 left-0 right-0 z-10 text-center bg-gradient-to-t",
              CTAButtonOverlay
            )}
            style={
              CONFIGS.Layout.Options.isUseBannerMode
                ? { backgroundColor: "rgba(0, 0, 0, 1)" }
                : undefined
            }
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              onClick={handleCallToAction}
              className={clsx(
                styles.CTA_btns_inner,
                " px-8 sm:px-12 py-2 sm:py-4 text-xl sm:text-4xl font-semibold text-black bg-yellow-300 rounded-xl mx-6 cursor-pointer"
              )}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              CONTINUE READING
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
```

- [ ] **Step 2: Type-check the new file**

From `red-chapters-playable/`:

```bash
./node_modules/.bin/tsc -b
```

Expected: PASS, no errors. (If you get an error like `Cannot find name 'AnimatePresence'`, double-check the import line at the top of the file.)

- [ ] **Step 3: Commit (skip — non-git workspace)**

Marker only.

---

## Task 3 — Create `LightHView.tsx` (Format H)

**Files:**
- Create: `red-chapters-playable/src/components/LightHView.tsx`

This is `LightView.tsx` (Format B) with the same three additions as Task 2: `AnimatePresence`+`tutorialImg` imports, `hasInteracted` state, scroll-hint overlay, and CTA wrapped in `AnimatePresence`.

- [ ] **Step 1: Create the file with the full content below**

Create `red-chapters-playable/src/components/LightHView.tsx` with this content:

```tsx
import type { AppData, Story } from "../types";
import {
  AnimatePresence,
  motion,
  useTransform,
  useScroll,
  useSpring,
  useMotionValueEvent,
} from "framer-motion";
import "../styles/animations.css";
import { CONFIGS } from "../data/configs";
import { useState, useMemo, useRef, useEffect } from "react";
import clsx from "clsx";
import styles from "./DefaultView.module.scss";
import tutorialImg from "../assets/cover/tutorial.png";

interface LightHViewProps {
  data: AppData;
  story: Story;
  onBack: () => void;
  onCallToAction: () => void;
}

const BG_COLOR = "#FFFFFF";

function toRoman(num: number): string {
  const pairs: Array<[number, string]> = [
    [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
    [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
  ];
  let n = Math.max(1, Math.floor(num));
  let out = "";
  for (const [val, sym] of pairs) {
    while (n >= val) {
      out += sym;
      n -= val;
    }
  }
  return out;
}

export function LightHView({
  data,
  story,
  onBack,
  onCallToAction,
}: LightHViewProps) {
  const [headerImage, setHeaderImage] = useState(story.image);
  const [storyTitleImage, setStoryTitleImage] = useState<"visible" | "hidden">("visible");
  const [hasInteracted, setHasInteracted] = useState(false);
  const { scrollY } = useScroll();

  const codeToCopyRef = useRef<string>("");
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);

  const [inputValue, setInputValue] = useState("");
  const [confirmedCode, setConfirmedCode] = useState("");

  const handleConfirmCode = () => {
    if (inputValue.trim() !== "") {
      codeToCopyRef.current = inputValue;
      setConfirmedCode(inputValue);
    }
  };

  const handleClearCode = () => {
    setInputValue("");
    setConfirmedCode("");
    codeToCopyRef.current = "";
  };

  const pagePaddingTop = CONFIGS.Layout.halfCoverBook.isUse ? "pt-[50vh]" : "pt-[30vh]";

  useMotionValueEvent(scrollY, "change", (latest) => {
    if (latest > 6 && !hasInteracted) setHasInteracted(true);
    if (latest >= 400) {
      setHeaderImage(story.titleImage);
      setStoryTitleImage("hidden");
    } else {
      setHeaderImage(story.image);
      setStoryTitleImage("visible");
    }
  });

  const rawHeight = useTransform(scrollY, [0, 400], ["50vh", "10vh"]);
  const smoothHeight = useSpring(rawHeight, { damping: 20, stiffness: 100 });
  const scale = useSpring(useTransform(scrollY, [0, 200], [1, 1]), {
    damping: 20,
    stiffness: 100,
  });

  const titleOpacity = useTransform(scrollY, [0, 100], [1, 0]);
  const titleY = useTransform(scrollY, [0, 100], [0, -20]);

  const progress = useTransform(scrollY, [0, 400], [0, 1]);
  const ribbonScale = useSpring(useTransform(progress, [0, 1], [0.3, 0]), {
    damping: 20,
    stiffness: 100,
  });
  const ribbonX = useSpring(useTransform(progress, [0, 1], [-3, -12]));
  const ribbonY = useSpring(useTransform(progress, [0, 1], [-3, -6]));

  CONFIGS.Layout.halfCoverBook.isUse = true;

  const chapters = useMemo(() => {
    if (story.chapterHeaders && story.contentEachChapter) {
      return story.chapterHeaders.map((header, idx) => {
        let chapterData = "";
        if (story.storyDataInApp) {
          chapterData = Array.isArray(story.storyDataInApp)
            ? story.storyDataInApp[idx]
            : (story.storyDataInApp as any)[`chapter${idx + 1}`];
        }
        return {
          title: header,
          body: story.contentEachChapter![idx] || "",
          data: chapterData || "",
        };
      });
    }

    const entries = Object.entries(story)
      .filter(([k, v]) => /^chapter\d+$/i.test(k) && typeof v === "string" && v.trim().length)
      .sort((a, b) => {
        const na = parseInt(a[0].match(/\d+/)![0], 10);
        const nb = parseInt(b[0].match(/\d+/)![0], 10);
        return na - nb;
      });

    return entries.map(([k, body], idx) => {
      let chapterData = "";
      if (story.storyDataInApp) {
        chapterData = Array.isArray(story.storyDataInApp)
          ? story.storyDataInApp[idx]
          : (story.storyDataInApp as any)[k];
      }
      return {
        title: `CHAPTER ${toRoman(idx + 1)}`,
        body: body as string,
        data: chapterData || "",
      };
    });
  }, [story]);

  useEffect(() => {
    if (chapters.length > 0 && !codeToCopyRef.current) {
      codeToCopyRef.current = chapters[0].data;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const chapterIndex = chapterRefs.current.findIndex(
              (ref) => ref === entry.target
            );

            if (chapterIndex !== -1 && chapters[chapterIndex]?.data) {
              codeToCopyRef.current = chapters[chapterIndex].data;
              console.warn(`StoryDataInApp: `, codeToCopyRef.current);
            }
          }
        });
      },
      {
        root: null,
        rootMargin: "-20% 0px -60% 0px",
        threshold: 0,
      }
    );

    const currentRefs = chapterRefs.current;
    currentRefs.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => {
      currentRefs.forEach((ref) => {
        if (ref) observer.unobserve(ref);
      });
    };
  }, [chapters]);

  const handleCallToAction = async () => {
    const textToCopy = codeToCopyRef.current;

    if (!textToCopy) {
      onCallToAction();
      return;
    }

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = textToCopy;
        textArea.style.position = "absolute";
        textArea.style.left = "-999999px";
        textArea.style.top = "-999999px";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand("copy");
        textArea.remove();
      }
    } catch (err) {
      console.warn("Copy failed (non-fatal):", err);
    } finally {
      onCallToAction();
    }
  };

  return (
    <motion.div
      className={`min-h-screen w-screen ${pagePaddingTop}`}
      style={{ backgroundColor: BG_COLOR }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
    >
      {CONFIGS.Dev.isDebug && (
        <div className="fixed top-20 right-4 z-[100] bg-black/80 p-4 rounded-lg border border-yellow-500 shadow-xl w-72">
          <p className="text-yellow-500 text-xs font-bold mb-3 uppercase flex justify-between items-center">
            <span>Tester Debug Tool</span>
          </p>
          <div className="space-y-4">
            <div>
              <label className="text-white text-[10px] block mb-1">Mã SẴN SÀNG COPY:</label>
              <div className="text-green-400 text-xs bg-gray-900 p-2 rounded truncate font-mono border border-gray-700">
                {confirmedCode || "--- Chờ scroll hoặc nhập ---"}
              </div>
            </div>
            <div>
              <label className="text-white text-[10px] block mb-1">Ghi đè mã test:</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Nhập mã..."
                  className="w-full bg-gray-800 text-white text-xs p-2 rounded border border-gray-600 focus:border-yellow-500 outline-none"
                />
                <button
                  onClick={handleConfirmCode}
                  className="bg-yellow-500 hover:bg-yellow-600 text-black text-[10px] font-bold px-3 rounded"
                >
                  XÁC NHẬN
                </button>
              </div>
            </div>
            {confirmedCode && (
              <button
                onClick={handleClearCode}
                className="w-full bg-red-500/20 hover:bg-red-500/40 text-red-400 text-[10px] py-1 rounded border border-red-500/50"
              >
                Hủy ghi đè (Reset)
              </button>
            )}
          </div>
        </div>
      )}

      {/* ===== Nav ===== */}
      {CONFIGS.Layout.Options.isHasNav && (
        <motion.div
          className="sticky top-0 z-20 shadow-sm"
          style={{ backgroundColor: BG_COLOR }}
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <div className="flex items-center justify-between top-0 left-0 right-0 p-2">
            <div className="flex items-center gap-4">
              <motion.button
                onClick={onBack}
                className="rounded-full bg-black/80 text-white text-xl py-2 px-6 flex items-center gap-2"
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                ←
              </motion.button>
              <motion.img
                src={data.appIcon}
                alt={data.appName}
                className="h-12 w-12 rounded-xl"
              />
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-black">
                  {data.appName}
                </h1>
                <p className="text-gray-700 text-sm sm:text-base">
                  {data.appSubtitle}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      <div
        className="fixed h-[20vh] bottom-0 left-0 right-0 z-9 inset-x-0"
        style={{
          background: `linear-gradient(to top, ${BG_COLOR} 0%, rgba(255, 255, 255, 0) 100%)`,
        }}
      />

      {/* ===== Story Header Image ===== */}
      {CONFIGS.Layout.halfCoverBook.isUse && (
        <motion.div
          className="fixed top-0 left-0 right-0 z-10 overflow-hidden"
          style={{ height: smoothHeight }}
        >
          <motion.img
            src={headerImage}
            alt={story.name}
            className="h-full w-full object-cover"
            style={{ scale }}
          />

          <div className={clsx(styles.storyTitle_Wrap, storyTitleImage)}>
            <motion.img src={story.storyTitle} alt="" className={clsx(styles.storyTitle)} />
          </div>

          <div className={clsx(styles.ribbon_wrap)}>
            <motion.img
              src={story.ribbon}
              alt=""
              className={clsx(styles.ribbon)}
              style={{ scale: ribbonScale, x: ribbonX, y: ribbonY }}
            />
          </div>

          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/20" />

          <motion.h1
            className="absolute bottom-0 left-0 right-0 text-3xl sm:text-5xl font-semibold text-center my-3 px-4 text-white"
            style={{ opacity: titleOpacity, y: titleY }}
          >
            {story.name}
          </motion.h1>
        </motion.div>
      )}

      {/* ===== Chapter Content ===== */}
      <motion.div
        className="mx-auto max-w-3xl px-6 pb-40 z-10 pt-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.2 }}
      >
        <div className="space-y-4 text-lg sm:text-xl leading-normal text-gray-800 text-justify mb-6">
          {story.blurb.split("\n").map((paragraph, index) => (
            <motion.p
              key={`blurb-${index}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.3 + index * 0.05 }}
            >
              {paragraph}
            </motion.p>
          ))}
        </div>

        {chapters.map((ch, ci) => (
          <section
            key={`ch-${ci}`}
            className="w-full pt-12"
            ref={(el) => {
              chapterRefs.current[ci] = el;
            }}
          >
            {CONFIGS.Story.isShowChapterText && ch.title.trim() !== "" && (
              <motion.h2
                className={clsx(
                  "mb-6 text-3xl font-bold text-black",
                  CONFIGS.Story.isChapterHasUnderLine ? "underline" : ""
                )}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
              >
                {ch.title}
              </motion.h2>
            )}

            <div className="space-y-4 text-lg sm:text-xl leading-normal text-justify text-black">
              {ch.body.split("\n").map((paragraph, index) => (
                <motion.p
                  key={`ch-${ci}-p-${index}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 + index * 0.05 }}
                >
                  {paragraph}
                </motion.p>
              ))}
            </div>
          </section>
        ))}
      </motion.div>

      {/* ===== Scroll Hint (visible until first scroll) ===== */}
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

      {/* ===== CTA Button (appears after first scroll) ===== */}
      <AnimatePresence>
        {hasInteracted && (
          <motion.div
            className={clsx(
              styles.CTA_Button,
              "fixed bottom-0 left-0 right-0 z-10 text-center"
            )}
            style={{
              background: `linear-gradient(to top, ${BG_COLOR} 0%, rgba(255, 255, 255, 0.8) 60%, rgba(255, 255, 255, 0.1) 100%)`,
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              onClick={handleCallToAction}
              className={clsx(
                styles.CTA_btns_inner,
                "px-8 sm:px-12 py-2 sm:py-4 text-xl sm:text-4xl font-semibold text-black rounded-xl mx-6 cursor-pointer"
              )}
              style={{
                background: "linear-gradient(180deg, #FFE27A 0%, #F5C043 100%)",
                boxShadow: "0 6px 14px rgba(180, 140, 20, 0.35)",
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              CONTINUE READING
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
```

- [ ] **Step 2: Type-check**

From `red-chapters-playable/`:

```bash
./node_modules/.bin/tsc -b
```

Expected: PASS, no errors.

- [ ] **Step 3: Commit (skip — non-git workspace)**

Marker only.

---

## Task 4 — Wire G and H into the type union (5 plumbing files)

**Files:**
- Modify: `red-chapters-playable/src/App.tsx:10`
- Modify: `red-chapters-playable/src/components/StoryView.tsx:6-19,32-48`
- Modify: `red-chapters-playable/src/components/StorySelection.tsx:14`
- Modify: `red-chapters-playable/src/components/DevPreviewPanel.tsx:3,15-23`
- Modify: `red-chapters-playable/src/data/configs.ts:18-20`

Each edit replaces the union `'A' | 'B' | 'C' | 'D' | 'E' | 'F'` with `'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H'`. `StoryView` also gets imports + two new route branches. `DevPreviewPanel` gets two new entries in its `TYPES` array and `TYPE_LABELS` record. `configs.ts` gets the JSDoc updated.

- [ ] **Step 1: Edit `src/App.tsx` line 10**

Replace:

```ts
type PlayableType = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
```

With:

```ts
type PlayableType = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';
```

- [ ] **Step 2: Edit `src/components/StoryView.tsx` — imports + union + routes**

Replace the import block (lines 6-11):

```ts
import { DefaultView } from "./DefaultViewe";
import { LightView } from "./LightView";
import { MagazineView } from "./MagazineView";
import { ReaderAppView } from "./ReaderAppView";
import { HotSearchView } from "./HotSearchView";
import { HomeFormatView } from "./HomeFormatView";
```

With:

```ts
import { DefaultView } from "./DefaultViewe";
import { LightView } from "./LightView";
import { MagazineView } from "./MagazineView";
import { ReaderAppView } from "./ReaderAppView";
import { HotSearchView } from "./HotSearchView";
import { HomeFormatView } from "./HomeFormatView";
import { DefaultGView } from "./DefaultGView";
import { LightHView } from "./LightHView";
```

Replace the `typeOverride` line (line 18):

```ts
  typeOverride?: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
```

With:

```ts
  typeOverride?: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';
```

Replace the `if (type === "F") ...` block (lines 45-47):

```ts
  if (type === "F") {
    return <HomeFormatView onCallToAction={onCallToAction} />;
  }
```

With:

```ts
  if (type === "F") {
    return <HomeFormatView onCallToAction={onCallToAction} />;
  }
  if (type === "G") {
    return <DefaultGView data={data} story={story} onBack={onBack} onCallToAction={onCallToAction} />;
  }
  if (type === "H") {
    return <LightHView data={data} story={story} onBack={onBack} onCallToAction={onCallToAction} />;
  }
```

- [ ] **Step 3: Edit `src/components/StorySelection.tsx` line 14**

Replace:

```ts
  typeOverride?: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
```

With:

```ts
  typeOverride?: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';
```

- [ ] **Step 4: Edit `src/components/DevPreviewPanel.tsx` — union + TYPES + TYPE_LABELS**

Replace line 3:

```ts
type PlayableType = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
```

With:

```ts
type PlayableType = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';
```

Replace lines 15-23 (the `TYPES` array and `TYPE_LABELS` record):

```ts
const TYPES: PlayableType[] = ['A', 'B', 'C', 'D', 'E', 'F'];
const TYPE_LABELS: Record<PlayableType, string> = {
  A: 'A · Dark',
  B: 'B · White',
  C: 'C · Magazine',
  D: 'D · Reader',
  E: 'E · Hot Search',
  F: 'F · Hot Home',
};
```

With:

```ts
const TYPES: PlayableType[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const TYPE_LABELS: Record<PlayableType, string> = {
  A: 'A · Dark',
  B: 'B · White',
  C: 'C · Magazine',
  D: 'D · Reader',
  E: 'E · Hot Search',
  F: 'F · Hot Home',
  G: 'G · Dark + Hint',
  H: 'H · White + Hint',
};
```

- [ ] **Step 5: Edit `src/data/configs.ts` lines 18-20 — JSDoc + union**

Replace:

```ts
        /**
         * @param playableType 'A' = dark mode (DefaultView), 'B' = white mode (LightView), 'C' = editorial magazine cream #F2EADD (MagazineView), 'D' = reader app mock (ReaderAppView), 'E' = hot search rotating cover deck (HotSearchView), 'F' = hot home with 4-story grid + per-story reader (HomeFormatView)
         */
        playableType: 'D' as 'A' | 'B' | 'C' | 'D' | 'E' | 'F',
```

With:

```ts
        /**
         * @param playableType 'A' = dark mode (DefaultView), 'B' = white mode (LightView), 'C' = editorial magazine cream #F2EADD (MagazineView), 'D' = reader app mock (ReaderAppView), 'E' = hot search rotating cover deck (HotSearchView), 'F' = hot home with 4-story grid + per-story reader (HomeFormatView), 'G' = dark + scroll hint + delayed CTA (DefaultGView), 'H' = white + scroll hint + delayed CTA (LightHView)
         */
        playableType: 'D' as 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H',
```

Note: keep the default value `'D'` as is — production default is unchanged.

- [ ] **Step 6: Type-check the whole project**

From `red-chapters-playable/`:

```bash
./node_modules/.bin/tsc -b
```

Expected: PASS, no errors. If a `Record<PlayableType, string>` complains about a missing key, you forgot to add `G` or `H` in `DevPreviewPanel.tsx`.

- [ ] **Step 7: Commit (skip — non-git workspace)**

Marker only.

---

## Task 5 — Verify in browser

**Files:** none modified — manual visual verification.

- [ ] **Step 1: Start dev server**

From `red-chapters-playable/`:

```bash
npm run dev
```

Expected: Vite prints a local URL (e.g. `http://localhost:5173/`). Open it.

- [ ] **Step 2: Open the DevPreviewPanel and switch to G**

In the browser, the top-left dev panel shows view buttons: A, B, C, D, E, F, G, H. Click **G**.

Expected:
- Page shows the dark reader (Format A look) with the cover hero on the top half.
- A bobbing hand image (`tutorial.png`) plus uppercase white "SCROLL TO READ" label appears centered on the screen.
- The bottom "CONTINUE READING" CTA is **not visible**.

- [ ] **Step 3: Scroll a tiny amount in G**

Scroll down ~10px (a small flick).

Expected:
- The scroll hint fades out (~0.3s).
- The yellow "CONTINUE READING" CTA fades in at the bottom (~0.3s).
- All other A behaviors still work: header image swaps after ~400px scroll, ribbon scales/translates, chapter text renders, debug panel works (toggle `CONFIGS.Dev.isDebug = true` in `configs.ts` to see it).

- [ ] **Step 4: Scroll back to top — hint should NOT reappear**

Scroll up to the very top.

Expected: hint stays gone, CTA stays visible. (Once-per-session behavior.)

- [ ] **Step 5: Switch to H, repeat steps 2-4**

Click **H** in the dev panel.

Expected:
- White/light reader (Format B look).
- Same hint overlay (white text, hand image) on load.
- Same fade-out + CTA fade-in on first scroll. CTA in H is the yellow gradient pill (B's style), not the flat yellow rectangle.

- [ ] **Step 6: Run a production build to confirm no SCSS / build errors**

From `red-chapters-playable/`:

```bash
npm run build
```

Expected: build succeeds, prints `dist/` output. If SCSS classes are unresolved or a TS file has an issue not caught by `tsc -b` alone, this is where it surfaces.

- [ ] **Step 7: Commit (skip — non-git workspace)**

Marker only.

---

## Verification checklist

When all tasks are done:

- [ ] `tsc -b` passes from `red-chapters-playable/`
- [ ] `npm run build` succeeds
- [ ] DevPreviewPanel shows 8 buttons: A B C D E F G H
- [ ] Format G: dark, hint visible on load, CTA hidden, fades after first scroll
- [ ] Format H: white, hint visible on load, CTA hidden, fades after first scroll
- [ ] Format A and Format B still behave exactly as before (no regression)
- [ ] Hint does not reappear after scrolling back to top
- [ ] CTA click still triggers clipboard copy + `onCallToAction()` (test by tapping after CTA appears; the openLinkApp bridge fires)
