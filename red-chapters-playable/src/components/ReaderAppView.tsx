import type { AppData, Story } from "../types";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { useState } from "react";
import clsx from "clsx";
import "../styles/animations.css";
import styles from "./ReaderAppView.module.scss";
import tutorialImg from "../assets/cover/tutorial.png";
import { CONFIGS } from "../data/configs";
import { RichText } from "./RichText";
import { useStoryTracker } from "./useStoryTracker";
import { InteractiveBody } from "./ChoiceCard";
import { useInteractiveStory } from "./useInteractiveStory";
import { EndCard } from "./EndCard";
import type { InteractiveNode } from "../data/interactiveTypes";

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

export function ReaderAppView({ story, onCallToAction }: ReaderAppViewProps) {
  // 1. GỌI HOOK Ở ĐÂY
  const { 
    chapters, 
    chapterRefs, 
    handleCallToAction, 
    handleUserInteraction, 
    debug 
  } = useStoryTracker(story, onCallToAction);

  const [hasInteracted, setHasInteracted] = useState(false);
  const interactive = useInteractiveStory(story, { maxInteractives: 4 });
  // Choosing an interactive option only writes the story (unlimited, no store).
  const handlePick = (node: InteractiveNode, optionId: string) => {
    interactive.pick(node.id, optionId);
  };
  // The other options of a decided card are locked: tapping one opens the store (CTA).
  const handleLockedTap = () => handleCallToAction("locked_option");
  const { scrollY } = useScroll();
  const coverScale = useTransform(scrollY, [0, 300], [1, 1.08]);
  const coverY = useTransform(scrollY, [0, 300], [0, -30]);

  useMotionValueEvent(scrollY, "change", (latest) => {
    if (latest > 6 && !hasInteracted) setHasInteracted(true);
  });

  return (
    <div className={styles.container}>
      {/* ===== DEBUG TOOL ===== */}
      {CONFIGS.Dev.isDebug && (
        <div className="fixed top-20 right-4 z-[100] bg-black/80 p-4 rounded-lg border border-yellow-500 shadow-xl w-72">
          <p className="text-yellow-500 text-xs font-bold mb-3 uppercase flex justify-between items-center">
            <span>Tester Debug Tool</span>
          </p>
          <div className="space-y-4">
            <div>
              <label className="text-white text-[10px] block mb-1">Mã SẴN SÀNG COPY:</label>
              <div className="text-green-400 text-xs bg-gray-900 p-2 rounded truncate font-mono border border-gray-700">
                {debug.confirmedCode || debug.codeToCopyRef.current || "--- Chờ scroll hoặc nhập ---"}
              </div>
            </div>
            <div>
              <label className="text-white text-[10px] block mb-1">Ghi đè mã test:</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={debug.inputValue}
                  onChange={(e) => debug.setInputValue(e.target.value)}
                  placeholder="Nhập mã..."
                  className="w-full bg-gray-800 text-white text-xs p-2 rounded border border-gray-600 focus:border-yellow-500 outline-none"
                />
                <button
                  onClick={debug.handleConfirmCode}
                  className="bg-yellow-500 hover:bg-yellow-600 text-black text-[10px] font-bold px-3 rounded"
                >
                  XÁC NHẬN
                </button>
              </div>
            </div>
            {debug.confirmedCode && (
              <button
                onClick={debug.handleClearCode}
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
          onClick={() => handleCallToAction("search_bar")} // Dùng CTA của hook
          aria-label="Search stories"
        >
          <span className={styles.searchIcon}>🔍</span>
          <span className={styles.searchPlaceholder}>{story.title || "Search stories..."}</span>
        </button>
      </div>

      {/* Tab pills */}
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

      {/* 2. GẮN SỰ KIỆN TƯƠNG TÁC ĐỂ AUTO COPY CHO VÙNG HERO VÀ CONTENT */}
      <div 
        className={styles.heroWrap} 
        onClick={handleUserInteraction}
        onTouchEnd={handleUserInteraction}
      >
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

      {/* Story Title */}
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

      {/* Content — Render chapter cards (Sử dụng ch.title từ hook) */}
      <div 
        className={styles.chaptersList}
        onClick={handleUserInteraction}
        onTouchEnd={handleUserInteraction}
      >
        {chapters.map((ch, idx) => {
          // Lưu ý: Đã đổi ch.rawTitle thành ch.title
          const { number, subtitle } = parseChapterHeader(ch.title, idx);
          const paragraphs = ch.body.split(/\n\s*\n/).filter((p) => p.trim().length);
          return (
            <article
              key={idx}
              className={styles.chapterCard}
              style={interactive.chapterHidden(idx) ? { display: "none" } : undefined}
              ref={(el) => { chapterRefs.current[idx] = el; }} // 3. GẮN REF
            >
              {ch.title && (
                <header className={styles.chapterHeader}>
                  <span className={styles.chapterNum}>Chapter {number}</span>
                  {subtitle && <h2 className={styles.chapterTitle}>{subtitle}</h2>}
                </header>
              )}
              <div className={styles.chapterBody}>
                {interactive.has(idx) ? (
                  <InteractiveBody
                    items={interactive.itemsFor(idx)}
                    theme="D"
                    picked={interactive.picked}
                    onPick={handlePick}
                    onLockedTap={handleLockedTap}
                    finalNodeId={interactive.finalNodeId}
                    renderPara={(text, key, _i, extra) => (
                      <p key={key} {...extra}><RichText text={text} /></p>
                    )}
                  />
                ) : (
                  paragraphs.map((p, pIdx) => (
                    <p key={pIdx}><RichText text={p} /></p>
                  ))
                )}
              </div>
            </article>
          );
        })}
      </div>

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

      <EndCard show={interactive.ended} onCta={() => handleCallToAction("end_card")} />

      {/* Sticky bottom CTA */}
      <div className={styles.stickyCtaWrap}>
        <motion.button
          className={styles.stickyCta}
          onClick={() => handleCallToAction("sticky_button")} // 4. GỌI HÀM CTA CỦA HOOK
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