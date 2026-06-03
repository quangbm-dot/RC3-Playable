import type { AppData, Story } from "../types";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo, useRef, useEffect } from "react";
import clsx from "clsx";
import styles from "./WhisperView.module.scss";
import tutorialImg from "../assets/cover/tutorial.png";
import { RichText } from "./RichText";
import { CONFIGS } from "../data/configs";

interface WhisperViewProps {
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

export function WhisperView({
  data,
  story,
  onCallToAction,
}: WhisperViewProps) {
  const [hasInteracted, setHasInteracted] = useState(false);

  const codeToCopyRef = useRef<string>("");
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  const [scrollEl, setScrollEl] = useState<HTMLDivElement | null>(null);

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
    if (!scrollEl) return;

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
        root: scrollEl,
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
      observer.disconnect();
    };
  }, [chapters, scrollEl]);

  const handleScroll = () => {
    if (!hasInteracted) setHasInteracted(true);
  };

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
      className={styles.root}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
    >
      {/* ===== Blurred cover background ===== */}
      <div className={styles.bgBlur} aria-hidden="true">
        <img src={story.image} alt="" />
        <div className={styles.bgOverlay} />
      </div>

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

      <div className={styles.container}>
        {/* ===== Top bar ===== */}
        <header className={styles.topBar}>
          <img src={data.appIcon} alt={data.appName} />
          <span>{data.appName}</span>
        </header>

        {/* ===== Hero card — floating 3D cover over blurred backdrop ===== */}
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
            onClick={handleCallToAction}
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

        {/* ===== Content card ===== */}
        <motion.section
          className={styles.contentCard}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
        >
          <span className={styles.shockBadge}>Shock!!</span>

          <div
            ref={setScrollEl}
            onScroll={handleScroll}
            className={styles.contentScroll}
          >
            {story.blurb && (
              <div className={styles.blurb}>
                {story.blurb.split("\n").map((paragraph, i) => (
                  <p key={`blurb-${i}`}>
                    <RichText text={paragraph} />
                  </p>
                ))}
              </div>
            )}

            {chapters.map((ch, ci) => (
              <section
                key={`ch-${ci}`}
                className={styles.chapter}
                ref={(el) => {
                  chapterRefs.current[ci] = el;
                }}
              >
                {CONFIGS.Story.isShowChapterText && ch.title.trim() !== "" && (
                  <h2
                    className={clsx(
                      styles.chapterTitle,
                      CONFIGS.Story.isChapterHasUnderLine && styles.chapterTitle_underline
                    )}
                  >
                    {ch.title}
                  </h2>
                )}
                <div className={styles.chapterBody}>
                  {ch.body.split("\n").map((paragraph, i) => (
                    <p key={`ch-${ci}-p-${i}`}>
                      <RichText text={paragraph} />
                    </p>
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

      {/* ===== CTA ===== */}
      <div className={styles.ctaWrap}>
        <motion.button
          type="button"
          onClick={handleCallToAction}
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
