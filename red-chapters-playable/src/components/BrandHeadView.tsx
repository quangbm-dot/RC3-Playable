import { motion } from "framer-motion";
import type { AppData, Story } from "../types";
import "../styles/animations.css";
import { CONFIGS } from "../data/configs";
import clsx from "clsx";
import styles from "./BrandHeadView.module.scss";
import { useStoryTracker } from "./useStoryTracker";

/** Plain reading text like the reference page: no red highlight, no italics (strip the *...* / **...** markers). */
const plain = (s: string) => s.replace(/\*{1,2}([^*\n]+)\*{1,2}/g, "$1");

interface BrandHeadViewProps {
  data: AppData;
  story: Story;
  onBack: () => void;
  onCallToAction: () => void;
}

/**
 * Type M: reading-app look. A sticky white head (app icon + name, story title), a square story cover, the story text in large type, and a pink "Continue reading" button with a pulsing
 * down arrow that stays at the bottom over a white fade. Plain story (no interactive cards); CTA copies the slug
 * like the other types.
 */
export function BrandHeadView({ data, story, onCallToAction }: BrandHeadViewProps) {
  const { chapters, chapterRefs, handleCallToAction, handleUserInteraction, debug } = useStoryTracker(story, onCallToAction);
  // CSV `title` wins (keeps apostrophes: "The Betrayer's Love Song"); the slug-based name is the fallback.
  const title = (story.title || story.displayName || "").trim();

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
        {/* ===== Sticky head: app icon + name, story title ===== */}
        <header className={styles.head}>
          <div className={styles.logo}>
            <img className={styles.logoImg} src={data.appIcon} alt={data.appName} draggable={false} />
            <div className={styles.logoText}>
              <strong>{data.appName}</strong>
              <span>{data.appSubtitle}</span>
            </div>
          </div>
          {title && <h2 className={styles.title}>{title}</h2>}
        </header>

        {/* ===== Story cover (square crop) ===== */}
        <div className={styles.hero}>
          <img className={styles.heroImg} src={story.image} alt={title} draggable={false} />
        </div>

        {/* ===== Chapters ===== */}
        <main className={styles.center}>
          {chapters.map((ch, ci) => (
            <section key={`ch-${ci}`} className={styles.chapter} ref={(el) => { chapterRefs.current[ci] = el; }}>
              {CONFIGS.Story.isShowChapterText && ch.title.trim() !== "" && (
                <h3 className={clsx(styles.chapterTitle, CONFIGS.Story.isChapterHasUnderLine && "underline")}>{ch.title}</h3>
              )}
              <div className={styles.chapterBody}>
                {ch.body.split("\n").map((paragraph, index) => (
                  <p key={`ch-${ci}-p-${index}`}>{plain(paragraph)}</p>
                ))}
              </div>
            </section>
          ))}
        </main>

        {/* ===== Pink button + down arrow ===== */}
        <footer className={styles.foot}>
          <button type="button" className={styles.btn} onClick={() => handleCallToAction("cta_button")}>
            Continue reading
          </button>
          <svg className={styles.arrow} viewBox="0 0 40 52" aria-hidden="true">
            <path className={styles.chev1} d="M5 6 L20 21 L35 6" />
            <path className={styles.chev2} d="M5 28 L20 43 L35 28" />
          </svg>
        </footer>
      </div>
    </motion.div>
  );
}
