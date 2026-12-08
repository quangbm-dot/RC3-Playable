import { motion } from "framer-motion";
import type { AppData, Story } from "../types";
import "../styles/animations.css";
import { CONFIGS } from "../data/configs";
import styles from "./AppBarView.module.scss";
import { useStoryTracker } from "./useStoryTracker";

/** Plain reading text: strip the *...* / **...** markers (no red highlight, no italics). */
const plain = (s: string) => s.replace(/\*{1,2}([^*\n]+)\*{1,2}/g, "$1");

interface AppBarViewProps {
  data: AppData;
  story: Story;
  onBack: () => void;
  onCallToAction: () => void;
}

/**
 * Type N: reading-app landing. A grey sticky app bar (app icon, name, "Read the full story" + an Install pill),
 * a sticky story title under it, the square story cover, the chapters in large sans-serif text and a big
 * gradient "What happens next? Click here to continue reading" button fixed at the bottom. Plain story (no
 * interactive cards); both buttons run the normal CTA (copy the slug + store) and are tracked.
 */
export function AppBarView({ data, story, onCallToAction }: AppBarViewProps) {
  const { chapters, chapterRefs, handleCallToAction, handleUserInteraction, debug } = useStoryTracker(story, onCallToAction);
  // CSV `title` wins (keeps apostrophes); the slug-based name is the fallback.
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
        {/* ===== Sticky app bar ===== */}
        <div className={styles.installBar}>
          <div className={styles.info}>
            <img className={styles.logo} src={data.appIcon} alt={data.appName} draggable={false} />
            <div className={styles.infoText}>
              <div className={styles.appName}>{data.appName}</div>
              <div className={styles.appSub}>Read the full story 📖❤</div>
            </div>
          </div>
          <button type="button" className={styles.installBtn} onClick={() => handleCallToAction("sticky_button")}>
            Install
          </button>
        </div>

        {/* ===== Sticky story title ===== */}
        {title && (
          <div className={styles.titleWrap}>
            <h1 className={styles.bookTitle}>{title}</h1>
          </div>
        )}

        {/* ===== Square cover ===== */}
        <div className={styles.cover}>
          <img className={styles.coverImg} src={story.image} alt={title} draggable={false} />
        </div>

        {/* ===== Chapters ===== */}
        <main className={styles.chapters}>
          {chapters.map((ch, ci) => (
            <section key={`ch-${ci}`} className={styles.chapter} ref={(el) => { chapterRefs.current[ci] = el; }}>
              {ch.title.trim() !== "" && <div className={styles.chapterTitle}>{ch.title}</div>}
              <div className={styles.chapterBody}>
                {ch.body.split("\n").map((paragraph, index) => (
                  <p key={`ch-${ci}-p-${index}`}>{plain(paragraph)}</p>
                ))}
              </div>
            </section>
          ))}
        </main>

        {/* ===== Bottom CTA ===== */}
        <div className={styles.bottom}>
          <button type="button" className={styles.bottomBtn} onClick={() => handleCallToAction("cta_button")}>
            ❤️😍What happens next? Click here to continue reading👉
          </button>
        </div>
      </div>
    </motion.div>
  );
}
