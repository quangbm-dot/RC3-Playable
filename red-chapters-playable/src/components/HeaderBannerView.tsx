import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import type { AppData, Story } from "../types";
import "../styles/animations.css";
import { CONFIGS } from "../data/configs";
import { HEADER_BANNER } from "../data/headerBanner";
import brandLogo from "../assets/interactive/brand-logo.png";
import clsx from "clsx";
import styles from "./HeaderBannerView.module.scss";
import { RichText } from "./RichText";
import { useStoryTracker } from "./useStoryTracker";
import { InteractiveBody } from "./ChoiceCard";
import { useInteractiveStory } from "./useInteractiveStory";
import { EndCard } from "./EndCard";
import type { InteractiveNode } from "../data/interactiveTypes";

interface HeaderBannerViewProps {
  data: AppData;
  story: Story;
  onBack: () => void;
  onCallToAction: () => void;
}

/**
 * Type L: sticky header banner (story art + RedChapters logo), white reading page and a pink
 * "Keep Reading" pill that stays at the bottom over a white fade. Same interactive cards as A-D.
 */
export function HeaderBannerView({ story, onCallToAction }: HeaderBannerViewProps) {
  const { chapters, chapterRefs, handleCallToAction, handleUserInteraction, debug } = useStoryTracker(story, onCallToAction);
  const interactive = useInteractiveStory(story, { maxInteractives: 4 });
  // Choosing an interactive option only writes the story (unlimited, no store).
  const handlePick = (node: InteractiveNode, optionId: string) => {
    interactive.pick(node.id, optionId);
  };
  // The other options of a decided card are locked: tapping one opens the store (CTA).
  const handleLockedTap = () => handleCallToAction("locked_option");

  // Shrink the fixed banner to a slim strip once the reader scrolls, so it never hides the card.
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.div
      className={styles.page}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
    >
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
                <button onClick={debug.handleConfirmCode} className="bg-yellow-500 hover:bg-yellow-600 text-black text-[10px] font-bold px-3 rounded">
                  XÁC NHẬN
                </button>
              </div>
            </div>
            {debug.confirmedCode && (
              <button onClick={debug.handleClearCode} className="w-full bg-red-500/20 hover:bg-red-500/40 text-red-400 text-[10px] py-1 rounded border border-red-500/50">
                Hủy ghi đè (Reset)
              </button>
            )}
          </div>
        </div>
      )}

      {/* ===== Fixed header banner (shrinks on scroll) ===== */}
      <div className={styles.bannerSpacer} />
      <div className={clsx(styles.banner, compact && styles.compact)}>
        <div className={styles.bannerInner}>
          <div className={styles.bannerArt}>
            <img className={styles.bannerImg} src={HEADER_BANNER} alt={story.name} draggable={false} />
          </div>
          <img className={styles.brandLogo} src={brandLogo} alt="RedChapters" draggable={false} />
        </div>
      </div>

      {/* ===== Chapter content ===== */}
      <div className={styles.container} onTouchEnd={handleUserInteraction}>
        {chapters.map((ch, ci) => (
          <section
            key={`ch-${ci}`}
            className={styles.chapter}
            style={interactive.chapterHidden(ci) ? { display: "none" } : undefined}
            ref={(el) => { chapterRefs.current[ci] = el; }}
          >
            {CONFIGS.Story.isShowChapterText && ch.title.trim() !== "" && (
              <h2 className={clsx(styles.chapterTitle, CONFIGS.Story.isChapterHasUnderLine && "underline")}>{ch.title}</h2>
            )}
            <div className={styles.chapterBody}>
              {interactive.has(ci) ? (
                <InteractiveBody
                  items={interactive.itemsFor(ci)}
                  theme="L"
                  picked={interactive.picked}
                  onPick={handlePick}
                  onLockedTap={handleLockedTap}
                  finalNodeId={interactive.finalNodeId}
                  renderPara={(text, key, _i, extra) => (
                    <p key={key} {...extra}><RichText text={text} /></p>
                  )}
                />
              ) : (
                ch.body.split("\n").map((paragraph, index) => (
                  <p key={`ch-${ci}-p-${index}`}><RichText text={paragraph} /></p>
                ))
              )}
            </div>
          </section>
        ))}
      </div>

      <EndCard show={interactive.ended} onCta={() => handleCallToAction("end_card")} buttonStyle="pink" />

      {/* ===== Pink pill CTA ===== */}
      <div className={styles.ctaWrap}>
        <div className={styles.ctaBtn} onClick={handleCallToAction} role="button">
          Keep Reading
        </div>
      </div>
    </motion.div>
  );
}
