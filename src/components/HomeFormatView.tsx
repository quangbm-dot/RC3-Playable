import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import styles from "./HomeFormatView.module.scss";
import iconImg from "../assets/Icon/icon.png";
import { CONFIGS } from "../data/configs";
import { HOT_F_STORIES, type HotStory, type HotStoryChapter } from "../data/hotSearchData";

interface HomeFormatViewProps {
  onCallToAction: () => void;
}

const STORIES: HotStory[] = HOT_F_STORIES.slice(0, 6);

async function silentClipboardWrite(text: string): Promise<void> {
  if (!text) return;
  if (typeof document !== "undefined" && !document.hasFocus()) return;
  if (!navigator.clipboard || !window.isSecureContext) return;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // ignored — see HotSearchView for rationale
  }
}

async function fullClipboardWrite(text: string): Promise<void> {
  if (!text) return;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "absolute";
    textArea.style.left = "-999999px";
    textArea.style.top = "-999999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const ok = document.execCommand("copy");
    textArea.remove();
    if (!ok) throw new Error("Both copy methods blocked by webview");
  } catch (err) {
    console.warn("Clipboard copy skipped:", err);
  }
}

interface FlatChapter {
  story: HotStory;
  chIdx: number;
  ch: HotStoryChapter;
  data: string; // `${slug}:${chIdx+1}` — same shape as Format A/B/C/D storyDataInApp
}

const SEARCH_CYCLE_MS = 2000;

export function HomeFormatView({ onCallToAction }: HomeFormatViewProps) {
  const [selected, setSelected] = useState<HotStory | null>(null);
  const [searchIdx, setSearchIdx] = useState(0);
  const codeToCopyRef = useRef<string>(STORIES[0]?.title ?? "");

  // Debug clipboard tool — same shape as HotSearchView / A-D views
  const [inputValue, setInputValue] = useState("");
  const [confirmedCode, setConfirmedCode] = useState("");
  const overrideActiveRef = useRef<boolean>(false);
  const handleConfirmCode = () => {
    if (inputValue.trim() !== "") {
      codeToCopyRef.current = inputValue;
      setConfirmedCode(inputValue);
      overrideActiveRef.current = true;
    }
  };
  const handleClearCode = () => {
    setInputValue("");
    setConfirmedCode("");
    overrideActiveRef.current = false;
    codeToCopyRef.current = selected?.title ?? STORIES[0]?.title ?? "";
  };

  // Flat list of chapters for the active reader. Each entry's `data` matches
  // Format A/B/C/D's storyDataInApp shape (`${slug}:${chapterNum}`).
  const flatChapters: FlatChapter[] = useMemo(() => {
    if (!selected) return [];
    return selected.chapters.map((ch, i) => ({
      story: selected,
      chIdx: i,
      ch,
      data: `${selected.slug}:${i + 1}`,
    }));
  }, [selected]);

  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  // Use a state-backed ref for the scrolling container so the IntersectionObserver
  // effect re-runs after the new reader actually mounts. (AnimatePresence
  // mode="wait" delays mount until the previous panel finishes exiting, so a
  // plain useRef would be null when the effect first fires.)
  const [chaptersListEl, setChaptersListEl] = useState<HTMLDivElement | null>(null);

  // Soft preview cap: user gets 2 total story-opens. Re-opening the same
  // story counts. The 3rd tap on ANY cover triggers the install CTA instead
  // of opening the reader.
  const openCountRef = useRef<number>(0);
  const OPEN_LIMIT = 2;

  // When returning to the grid (no story selected), queue the cycling search
  // bar's current story slug so the CTA / search-bar tap copies something
  // meaningful and stays in sync with what the user sees.
  useEffect(() => {
    if (overrideActiveRef.current) return;
    if (!selected) {
      const target = STORIES[searchIdx]?.slug ?? STORIES[0]?.slug ?? "";
      codeToCopyRef.current = target;
      void silentClipboardWrite(target);
      console.warn(`StoryDataInApp:`, codeToCopyRef.current);
    }
  }, [selected, searchIdx]);

  // Cycle the search bar through the 4 story titles every 2s while in grid
  // mode. Pause when the user has opened a story (reader mode shows the
  // selected story's title instead).
  useEffect(() => {
    if (selected) return;
    const id = window.setInterval(() => {
      setSearchIdx((i) => (i + 1) % STORIES.length);
    }, SEARCH_CYCLE_MS);
    return () => window.clearInterval(id);
  }, [selected]);

  // Per-chapter clipboard tracking — same logic as ReaderAppView (Format D).
  // The chaptersList element scrolls internally, so we use it as the observer
  // root. As each chapter's start crosses the trigger band the clipboard target
  // updates to that chapter's `slug:N` data.
  //
  // Note: we do NOT seed the ref to `slug:1` on mount. handleStoryOpen already
  // set it to the bare story slug — the observer overwrites with `slug:N` only
  // after the user actually scrolls a chapter into view.
  //
  // Effect depends on `chaptersListEl` (state-backed) so it re-runs once the
  // reader's DOM is actually mounted, after AnimatePresence's exit animation.
  useEffect(() => {
    if (flatChapters.length === 0) return;
    if (!chaptersListEl) return;

    chapterRefs.current = chapterRefs.current.slice(0, flatChapters.length);

    const observer = new IntersectionObserver(
      (entries) => {
        if (overrideActiveRef.current) return;
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const idx = chapterRefs.current.findIndex((r) => r === entry.target);
          if (idx !== -1 && flatChapters[idx]) {
            codeToCopyRef.current = flatChapters[idx].data;
            void silentClipboardWrite(codeToCopyRef.current);
            console.warn(`StoryDataInApp:`, codeToCopyRef.current);
          }
        });
      },
      {
        root: chaptersListEl,
        rootMargin: "-20% 0px -60% 0px",
        threshold: 0,
      },
    );

    const refs = chapterRefs.current.slice(0, flatChapters.length);
    refs.forEach((ref) => { if (ref) observer.observe(ref); });
    return () => {
      refs.forEach((ref) => { if (ref) observer.unobserve(ref); });
      observer.disconnect();
    };
  }, [flatChapters, chaptersListEl]);

  const handleCallToAction = async () => {
    await fullClipboardWrite(codeToCopyRef.current);
    onCallToAction();
  };

  const handleStoryOpen = (story: HotStory) => {
    if (openCountRef.current >= OPEN_LIMIT) {
      // 3rd open of any cover → copy its slug then bounce straight to the store.
      if (!overrideActiveRef.current) {
        codeToCopyRef.current = story.slug;
      }
      void handleCallToAction();
      return;
    }
    openCountRef.current += 1;
    // Stage the story's bare slug into clipboard the moment the user taps the
    // cover. If they immediately tap "Read Now!" without scrolling, that's the
    // value that gets copied. Once they scroll, the IntersectionObserver below
    // upgrades the value to `${slug}:${chapterNum}`.
    if (!overrideActiveRef.current) {
      codeToCopyRef.current = story.slug;
      void silentClipboardWrite(story.slug);
      console.warn(`StoryDataInApp:`, codeToCopyRef.current);
    }
    setSelected(story);
    chapterRefs.current = [];
  };

  const handleBack = () => {
    setSelected(null);
    chapterRefs.current = [];
  };

  return (
    <div className={styles.container}>
      {CONFIGS.Dev.isDebug && (
        <div
          className="fixed top-20 right-4 z-[100] bg-black/80 p-4 rounded-lg border border-yellow-500 shadow-xl w-72"
          onClick={(e) => e.stopPropagation()}
        >
          <p className="text-yellow-500 text-xs font-bold mb-3 uppercase">Tester Debug Tool</p>
          <div className="space-y-4">
            <div>
              <label className="text-white text-[10px] block mb-1">Mã SẴN SÀNG COPY:</label>
              <div className="text-green-400 text-xs bg-gray-900 p-2 rounded truncate font-mono border border-gray-700">
                {confirmedCode || codeToCopyRef.current || "--- Chưa chọn truyện ---"}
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

      <header className={styles.header}>
        <img src={iconImg} alt="App icon" className={styles.icon} />
        <h1 className={styles.title}>Hot Search</h1>
      </header>

      <button
        type="button"
        className={styles.searchBar}
        onClick={(e) => {
          e.stopPropagation();
          handleCallToAction();
        }}
        aria-label="Open in app"
      >
        <span className={styles.searchIcon}>🔍</span>
        <div className={styles.searchTextWrap}>
          <AnimatePresence mode="wait">
            <motion.span
              key={selected ? `sel-${selected.slug}` : `cycle-${searchIdx}`}
              className={styles.searchText}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35 }}
            >
              {selected ? selected.title : STORIES[searchIdx]?.title ?? ""}
            </motion.span>
          </AnimatePresence>
        </div>
      </button>

      <AnimatePresence mode="wait">
        {selected ? (
          <motion.div
            key={`reader-${selected.slug}`}
            className={styles.reader}
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -60 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            <div className={styles.readerHero}>
              <button
                className={styles.backBtn}
                onClick={(e) => {
                  e.stopPropagation();
                  handleBack();
                }}
                aria-label="Back"
              >
                ← Back
              </button>
              <img src={selected.src} alt={selected.title} className={styles.readerCover} />
              <h2 className={styles.readerTitle}>{selected.title}</h2>
            </div>

            <div className={styles.chaptersList} ref={setChaptersListEl}>
              {flatChapters.map((entry, idx) => {
                const { ch, chIdx } = entry;
                return (
                  <article
                    key={`${entry.story.slug}-${chIdx}`}
                    className={styles.chapterCard}
                    ref={(el) => { chapterRefs.current[idx] = el; }}
                  >
                    {ch.header && (
                      <header className={styles.chapterHeader}>
                        <span className={styles.chapterNum}>Chapter {chIdx + 1}</span>
                        <h3 className={styles.chapterTitle}>
                          {ch.header.replace(/^Chapter\s+\d+:\s*/i, "")}
                        </h3>
                      </header>
                    )}
                    <div className={styles.chapterBody}>
                      {ch.body.split(/\n\s*\n/).filter((p) => p.trim()).map((p, pIdx) => (
                        <p key={pIdx}>{p}</p>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>

            <div className={styles.readerCtaWrap}>
              <motion.button
                className={styles.cta}
                onClick={(e) => {
                  e.stopPropagation();
                  handleCallToAction();
                }}
                whileTap={{ scale: 0.96 }}
              >
                Read Now!
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="grid"
            className={styles.gridWrap}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className={styles.sectionLabel}>
              <span>🔥 Trending Now</span>
            </div>
            <div className={styles.grid}>
              {STORIES.map((story) => (
                <motion.button
                  key={story.slug}
                  className={styles.gridCard}
                  onClick={() => handleStoryOpen(story)}
                  whileTap={{ scale: 0.97 }}
                  whileHover={{ y: -4 }}
                >
                  <div className={styles.gridCoverWrap}>
                    <img src={story.src} alt={story.title} className={styles.gridCover} />
                    <div className={styles.gridCoverGradient} />
                    <span className={styles.newBadge}>New Updated</span>
                  </div>
                  <div className={styles.gridTitle}>{story.title}</div>
                </motion.button>
              ))}
            </div>

            {/* Read All! pinned to the bottom of the grid view — taps go straight
                to the install CTA (clipboard write + openLinkApp). */}
            <div className={styles.gridCtaWrap}>
              <motion.button
                className={styles.cta}
                onClick={(e) => {
                  e.stopPropagation();
                  handleCallToAction();
                }}
                whileTap={{ scale: 0.96 }}
              >
                Read All!
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
