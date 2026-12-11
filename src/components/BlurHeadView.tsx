import { motion } from "framer-motion";
import type { AppData, Story } from "../types";
import "../styles/animations.css";
import { CONFIGS } from "../data/configs";
import styles from "./BlurHeadView.module.scss";
import { useStoryTracker } from "./useStoryTracker";
import { SnowOverlay } from "./SnowOverlay";
import { ChristmasCtaButton } from "./ChristmasCtaButton";
import { seasonalEffectFor } from "../data/seasonalEffects";
import ringImg from "../assets/typeO/ring.png";
import handImg from "../assets/typeO/hand.png";

/** Plain reading text: strip the *...* / **...** markers (no red highlight, no italics). */
const plain = (s: string) => s.replace(/\*{1,2}([^*\n]+)\*{1,2}/g, "$1");

const STAR = "M12 2.5l2.94 5.96 6.58.96-4.76 4.64 1.12 6.56L12 17.54l-5.88 3.08 1.12-6.56-4.76-4.64 6.58-.96L12 2.5z";

interface BlurHeadViewProps {
  data: AppData;
  story: Story;
  onBack: () => void;
  onCallToAction: () => void;
}

/**
 * Type O: novel-reader landing. A dark blurred-cover header (small cover + title + rating / reading / discussion
 * stats), a white rounded sheet with the plain chapter text, and a red pill "Continue" button fixed at the
 * bottom with a pulsing ring and a tapping hand. Plain story (no interactive cards); the button runs the
 * normal CTA (copy the slug + store) and is tracked.
 */
export function BlurHeadView({ story, onCallToAction }: BlurHeadViewProps) {
  const { chapters, chapterRefs, handleCallToAction, handleUserInteraction, debug } = useStoryTracker(story, onCallToAction);
  const title = (story.title || story.displayName || "").trim();
  // Christmas look (snow in the header + decorated CTA) for stories listed in data/seasonalEffects.ts.
  const isSnow = seasonalEffectFor(story) === "snow";
  const star = (cls: string, k: number) => (
    <svg key={k} className={cls} viewBox="0 0 24 24" aria-hidden="true">
      <path className={styles.starFill} d={STAR} />
      <path className={styles.starOutline} d={STAR} />
    </svg>
  );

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

      <div className={styles.app} onTouchEnd={handleUserInteraction}>
        <header className={styles.header}>
          <div className={styles.headerBg}>
            <img src={story.image} alt="" draggable={false} />
          </div>
          {/* Seasonal snow over the dark header only (data/seasonalEffects.ts) */}
          {isSnow && <SnowOverlay mode="container" count={25} />}
          <div className={styles.inner}>
            <div className={styles.bookInfo}>
              <img className={styles.cover} src={story.image} alt={title} draggable={false} />
              <div className={styles.bookTitle}>{title}</div>
            </div>
            <div className={styles.stats}>
              <div className={styles.statsItem}>
                <span className={styles.statsValue}>
                  9.8
                  <span className={styles.stars} aria-hidden="true">
                    {[0, 1, 2, 3].map((k) => star(styles.filled, k))}
                    {star(styles.half, 4)}
                  </span>
                </span>
                <span className={styles.statsLabel}>6,393 Comments</span>
              </div>
              <div className={styles.statsItem}>
                <span className={styles.statsValue}>
                  3.2<span className={styles.statsUnit}>M</span>
                </span>
                <span className={styles.statsLabel}>Reading</span>
              </div>
              <div className={styles.statsItem}>
                <span className={styles.statsValue}>
                  55.9<span className={styles.statsUnit}>K</span>
                </span>
                <span className={styles.statsLabel}>Discussion</span>
              </div>
            </div>
          </div>
        </header>

        <main className={styles.content}>
          <div className={styles.inner}>
            {chapters.map((ch, ci) => (
              <section key={`ch-${ci}`} className={styles.chapter} ref={(el) => { chapterRefs.current[ci] = el; }}>
                {ch.title.trim() !== "" && <div className={styles.chapterTitle}>{ch.title}</div>}
                {ch.body.split("\n").map((paragraph, index) =>
                  paragraph.trim() === "" ? (
                    <i key={`ch-${ci}-p-${index}`} className={styles.gap} />
                  ) : (
                    <p key={`ch-${ci}-p-${index}`}>{plain(paragraph)}</p>
                  ),
                )}
              </section>
            ))}
          </div>
        </main>

        <div className={styles.bottom}>
          <div className={styles.inner}>
            {isSnow ? (
              // Christmas artwork button (data/seasonalEffects.ts); ring + hand moved below the gift.
              <button type="button" className={styles.xmasButton} onClick={() => handleCallToAction("cta_button")}>
                <ChristmasCtaButton variant="red" />
                <img className={styles.xmasRing} src={ringImg} alt="" draggable={false} />
                <img className={styles.xmasHand} src={handImg} alt="" draggable={false} />
              </button>
            ) : (
              <button type="button" className={styles.button} onClick={() => handleCallToAction("cta_button")}>
                Continue
                <img className={styles.ring} src={ringImg} alt="" draggable={false} />
                <img className={styles.hand} src={handImg} alt="" draggable={false} />
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
