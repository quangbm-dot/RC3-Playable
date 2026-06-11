import type { AppData, Story } from "../types";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import clsx from "clsx";
import styles from "./WhisperView.module.scss";
import tutorialImg from "../assets/cover/tutorial.png";
import { RichText } from "./RichText";
import { CONFIGS } from "../data/configs";
import { useStoryTracker } from "./useStoryTracker"; // <-- IMPORT HOOK

interface WhisperViewProps {
  data: AppData;
  story: Story;
  onBack: () => void;
  onCallToAction: () => void;
}

export function WhisperView({
  data,
  story,
  onCallToAction,
}: WhisperViewProps) {
  const [hasInteracted, setHasInteracted] = useState(false);

  // 1. GỌI HOOK
  const { 
    chapters, 
    chapterRefs, 
    handleCallToAction, 
    handleUserInteraction, 
    debug 
  } = useStoryTracker(story, onCallToAction);

  const handleScroll = () => {
    if (!hasInteracted) setHasInteracted(true);
  };

  return (
    <motion.div
      className={styles.root}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
    >
      <div className={styles.bgBlur} aria-hidden="true">
        <img src={story.image} alt="" />
        <div className={styles.bgOverlay} />
      </div>

      {/* ===== DEBUG TOOL ===== */}
      {CONFIGS.Dev.isShowDebugClipBoard && (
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

      <div className={styles.container}>
        <header className={styles.topBar}>
          <img src={data.appIcon} alt={data.appName} />
          <span>{data.appName}</span>
        </header>

        <motion.section
          className={styles.heroCard}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
        >
          <img className={styles.heroCardBg} src={story.image} alt="" aria-hidden="true" />
          <div className={styles.heroCardOverlay} aria-hidden="true" />
          <div
            className={styles.heroCoverWrap}
            // onClick={handleUserInteraction} // Gắn Auto-copy khi chạm vào ảnh
            onTouchEnd={handleUserInteraction}
            role="button"
            aria-label="Open app"
          >
            <img
              className={styles.heroCover}
              src={story.thumbImage || story.image}
              alt={story.title || story.name}
            />
          </div>
          <h1 className={styles.heroTitle}>{story.title || story.name}</h1>
          <span className={styles.hotTag}>
            <span className={styles.flameIcon} aria-hidden="true">🔥</span>
            Hot Search
          </span>
        </motion.section>

        <motion.section
          className={styles.contentCard}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
        >
          <span className={styles.shockBadge}>Shock!!</span>

          {/* 2. GẮN SỰ KIỆN AUTO COPY VÀO VÙNG SCROLL */}
          <div
            onScroll={handleScroll}
            // onClick={handleUserInteraction}
            onTouchEnd={handleUserInteraction}
            className={styles.contentScroll}
          >
            {story.blurb && (
              <div className={styles.blurb}>
                {story.blurb.split("\n").map((paragraph, i) => (
                  <p key={`blurb-${i}`}><RichText text={paragraph} /></p>
                ))}
              </div>
            )}

            {chapters.map((ch, ci) => (
              <section
                key={`ch-${ci}`}
                className={styles.chapter}
                ref={(el) => { chapterRefs.current[ci] = el; }} // 3. GẮN REF
              >
                {CONFIGS.Story.isShowChapterText && ch.title.trim() !== "" && (
                  <h2 className={clsx(styles.chapterTitle, CONFIGS.Story.isChapterHasUnderLine && styles.chapterTitle_underline)}>
                    {ch.title}
                  </h2>
                )}
                <div className={styles.chapterBody}>
                  {ch.body.split("\n").map((paragraph, i) => (
                    <p key={`ch-${ci}-p-${i}`}><RichText text={paragraph} /></p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <AnimatePresence>
            {!hasInteracted && (
              <motion.img
                src={tutorialImg}
                alt=""
                className={styles.handHint}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                aria-hidden="true"
              />
            )}
          </AnimatePresence>
        </motion.section>
      </div>

      <div className={styles.ctaWrap}>
        <motion.button
          type="button"
          onClick={handleCallToAction} // 4. NÚT CTA
          className={styles.ctaButton}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          whileTap={{ scale: 0.96 }}
        >
          KEEP READING
        </motion.button>
      </div>
    </motion.div>
  );
}