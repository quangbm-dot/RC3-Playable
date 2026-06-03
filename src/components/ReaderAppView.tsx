import type { AppData, Story } from "../types";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import "../styles/animations.css";
import styles from "./ReaderAppView.module.scss";
import tutorialImg from "../assets/cover/tutorial.png";
import { CONFIGS } from "../data/configs";
import { RichText } from "./RichText";

interface ReaderAppViewProps {
  data: AppData;
  story: Story;
  onBack: () => void;
  onCallToAction: () => void;
}

const TABS = ["Trending", "New", "Romance", "Drama", "Fantasy"];

function parseChapterHeader(raw: string, index: number): { number: string; subtitle: string } {
  const match = /Chapter\s+(\d+):\s*(.+)/i.exec(raw);
  if (match) return { number: String(parseInt(match[1], 10)), subtitle: match[2].trim() };
  return { number: String(index + 1), subtitle: raw };
}

interface ChapterEntry {
  rawTitle: string;
  body: string;
  data: string;
}

export function ReaderAppView({ story, onCallToAction }: ReaderAppViewProps) {
  const [hasInteracted, setHasInteracted] = useState(false);
  const { scrollY } = useScroll();
  const coverScale = useTransform(scrollY, [0, 300], [1, 1.08]);
  const coverY = useTransform(scrollY, [0, 300], [0, -30]);

  const codeToCopyRef = useRef<string>("");
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);

  // Debug clipboard tool — manual override, same as A/B/C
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

  useMotionValueEvent(scrollY, "change", (latest) => {
    if (latest > 6 && !hasInteracted) setHasInteracted(true);
  });

  // Same chapter parsing logic as A/B/C — split by chapterHeaders if present, else fallback
  const chapters: ChapterEntry[] = useMemo(() => {
    if (story.chapterHeaders && story.chapterHeaders.length && story.contentEachChapter) {
      return story.chapterHeaders.map((header, idx) => {
        let chapterData = "";
        if (story.storyDataInApp) {
          chapterData = Array.isArray(story.storyDataInApp)
            ? story.storyDataInApp[idx]
            : (story.storyDataInApp as any)[`chapter${idx + 1}`];
        }
        return {
          rawTitle: header,
          body: story.contentEachChapter![idx] || "",
          data: chapterData || "",
        };
      });
    }

    // Fallback: legacy chapterN keys
    const entries = Object.entries(story)
      .filter(([k, v]) => /^chapter\d+$/i.test(k) && typeof v === "string" && (v as string).trim().length)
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
        rawTitle: "",
        body: body as string,
        data: chapterData || "",
      };
    });
  }, [story]);

  // Clipboard observer — identical logic to DefaultView/LightView/MagazineView
  // Default: chapter 1 data; updates as the START of each chapter scrolls into the trigger band
  useEffect(() => {
    if (chapters.length > 0 && !codeToCopyRef.current) {
      codeToCopyRef.current = chapters[0].data;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = chapterRefs.current.findIndex((ref) => ref === entry.target);
            if (idx !== -1 && chapters[idx]?.data) {
              codeToCopyRef.current = chapters[idx].data;
              console.warn(`StoryDataInApp:`, codeToCopyRef.current);
            }
          }
        });
      },
      { root: null, rootMargin: "-20% 0px -60% 0px", threshold: 0 },
    );

    const refs = chapterRefs.current;
    refs.forEach((ref) => { if (ref) observer.observe(ref); });
    return () => {
      refs.forEach((ref) => { if (ref) observer.unobserve(ref); });
    };
  }, [chapters]);

  // Same clipboard write as A/B/C — try clipboard API, fallback to execCommand, swallow errors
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
        const ok = document.execCommand("copy");
        textArea.remove();
        if (!ok) throw new Error("Both copy methods blocked by webview");
      }
    } catch (err) {
      console.warn("Clipboard copy skipped:", err);
    } finally {
      onCallToAction();
    }
  };

  const handleAnyClick = () => handleCallToAction();

  return (
    <div className={styles.container}>
      {/* Debug clipboard tool — only visible when CONFIGS.Dev.isDebug = true (same UI as A/B/C) */}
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

      {/* Sticky Top Bar — Search + Bell */}
      <div className={styles.topBar}>
        <button
          className={styles.searchBar}
          onClick={handleAnyClick}
          aria-label="Search stories"
        >
          <span className={styles.searchIcon}>🔍</span>
          <span className={styles.searchPlaceholder}>{story.title || "Search stories..."}</span>
        </button>
      </div>

      {/* Tab pills — only Trending is active (no-op on click); the rest are dimmed/disabled */}
      <div className={styles.tabsScroller}>
        <div className={styles.tabs}>
          {TABS.map((label, idx) => {
            const isActive = idx === 0;
            return (
              <button
                key={label}
                type="button"
                className={clsx(
                  styles.tabPill,
                  isActive ? styles.tabPillActive : styles.tabPillDisabled,
                )}
                disabled={!isActive}
                aria-disabled={!isActive}
                onClick={(e) => e.preventDefault()}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Hero — full-bleed cover with slug-text.png title overlay (like Type A) */}
      <div className={styles.heroWrap} onClick={handleAnyClick}>
        <motion.img
          src={story.image}
          alt={story.name}
          className={styles.heroImg}
          style={{ scale: coverScale, y: coverY }}
        />
        <div className={styles.heroGradient} />
        {story.storyTitle && (
          <img
            src={story.storyTitle}
            alt={story.title || story.name}
            className={styles.heroTitleImg}
          />
        )}
        <div className={styles.statsBadge}>
          <span>⭐ 4.9</span>
          <span className={styles.statsDot}>·</span>
          <span>12.4K reads</span>
          <span className={styles.statsDot}>·</span>
          <span>🔥 Hot</span>
        </div>
      </div>

      {/* Story Title (from CSV `title` column) */}
      {story.title && (
        <h1 className={styles.storyTitle}>
          <span className={styles.titleFire}>🔥</span>
          <span className={styles.titleText}>{story.title}</span>
          <span className={styles.titleFire}>🔥</span>
        </h1>
      )}

      {/* Blurb card */}
      {story.blurb && (
        <div className={styles.blurbCard}>
          <div className={styles.blurbLabel}>SYNOPSIS</div>
          <p className={styles.blurbText}><RichText text={story.blurb} /></p>
        </div>
      )}

      {/* Content — render chapter cards. If chapter has no header (rawTitle === ""),
          omit the Chapter N header → looks like plain content. Single article = single ref
          → clipboard defaults to chapter 1 data on mount. */}
      <div className={styles.chaptersList}>
        {chapters.map((ch, idx) => {
          const { number, subtitle } = parseChapterHeader(ch.rawTitle, idx);
          const paragraphs = ch.body.split(/\n\s*\n/).filter((p) => p.trim().length);
          return (
            <article
              key={idx}
              className={styles.chapterCard}
              ref={(el) => { chapterRefs.current[idx] = el; }}
            >
              {ch.rawTitle && (
                <header className={styles.chapterHeader}>
                  <span className={styles.chapterNum}>Chapter {number}</span>
                  {subtitle && <h2 className={styles.chapterTitle}>{subtitle}</h2>}
                </header>
              )}
              <div className={styles.chapterBody}>
                {paragraphs.map((p, pIdx) => (
                  <p key={pIdx}><RichText text={p} /></p>
                ))}
              </div>
            </article>
          );
        })}
      </div>

      {/* Bottom spacer for sticky CTA */}
      <div className={styles.bottomSpacer} />

      {/* Scroll hint overlay */}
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

      {/* Sticky bottom CTA */}
      <div className={styles.stickyCtaWrap}>
        <motion.button
          className={styles.stickyCta}
          onClick={handleCallToAction}
          whileTap={{ scale: 0.96 }}
        >
          <span className={styles.ctaIcon}>📖</span>
          Keep Reading
          <span className={styles.ctaArrow}>→</span>
        </motion.button>
      </div>
    </div>
  );
}
