import type { AppData, Story } from "../types";
import { motion } from "framer-motion";
import { useState, useMemo, useRef, useEffect } from "react";
import clsx from "clsx";
import styles from "./SearchCardView.module.scss";
import { CONFIGS } from "../data/configs";
import { RichText } from "./RichText";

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

interface SearchCardViewProps {
  data: AppData;
  story: Story;
  onBack: () => void;
  onCallToAction: () => void;
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="10.5" cy="10.5" r="6.5" />
      <line x1="20" y1="20" x2="15.2" y2="15.2" />
    </svg>
  );
}

function OrnamentCorner({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M2 14 C 2 8, 8 2, 14 2" />
      <path d="M6 12 C 6 8, 8 6, 12 6" />
      <circle cx="10" cy="10" r="1.6" fill="currentColor" stroke="none" />
      <path d="M2 22 L 6 22 L 6 18" />
      <path d="M22 2 L 22 6 L 18 6" />
      <path d="M14 2 C 17 2, 20 4, 22 6" strokeDasharray="1.5 2" />
    </svg>
  );
}

export function SearchCardView({
  story,
  onCallToAction,
}: SearchCardViewProps) {

  console.log("Rendering SearchCardView với story:", story);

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

  const fullTitle = useMemo(
    () => (story.title || story.name || "").trim(),
    [story.title, story.name]
  );

  const titlePrefix = useMemo(() => {
    if (fullTitle.length <= 12) return fullTitle;
    return fullTitle.slice(0, 12);
  }, [fullTitle]);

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
            const i = chapterRefs.current.findIndex((r) => r === entry.target);
            if (i !== -1 && chapters[i]?.data) {
              codeToCopyRef.current = chapters[i].data;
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
      observer.disconnect();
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

  // Scene shows the standalone cover (slug.jpg) centered over a blurred slug-cover.png backdrop
  const sceneSrc = story.thumbImage || story.image;

  return (
    <motion.div
      className={styles.root}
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
                {confirmedCode || codeToCopyRef.current || "--- Chờ data ---"}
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
        <motion.h1
          className={styles.title}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          {fullTitle}
        </motion.h1>

        <motion.div
          className={styles.searchCard}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.06 }}
        >
          <SearchIcon className={styles.searchIcon} />
          <p className={styles.searchText}>
            Download the app and search{" "}
            <span className={styles.searchPrefix}>'{titlePrefix}...'</span>, It will
            automatically jump to the book.
          </p>
        </motion.div>

        <motion.div
          className={styles.quoteBox}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.12 }}
        >
          <OrnamentCorner className={`${styles.corner} ${styles.cornerTL}`} />
          <OrnamentCorner className={`${styles.corner} ${styles.cornerTR}`} />
          <OrnamentCorner className={`${styles.corner} ${styles.cornerBL}`} />
          <OrnamentCorner className={`${styles.corner} ${styles.cornerBR}`} />
          <p className={styles.quoteText}>
            📚✨ Dive into endless stories and enjoy your reading journey today! 🎉
          </p>
        </motion.div>

        <motion.div
          className={styles.scene}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.18 }}
        >
          <img
            className={styles.sceneBlurBg}
            src={story.image}
            alt=""
            aria-hidden="true"
          />
          <img className={styles.sceneCover} src={sceneSrc} alt={fullTitle} />

          {/* Top-left trending badge */}
          <span className={styles.sceneTrend}>🔥 #1 Trending</span>

          {/* Bottom info bar — rating · reads · hot */}
          <div className={styles.sceneGradient} aria-hidden="true" />
          <div className={styles.sceneInfo}>
            <span className={styles.infoStat}>
              <span className={styles.infoStar} aria-hidden="true">⭐</span> 4.9
            </span>
            <span className={styles.infoDot}>·</span>
            <span className={styles.infoStat}>12.4K reads</span>
            <span className={styles.infoDot}>·</span>
            <span className={styles.infoHot}>🔥 Hot</span>
          </div>
        </motion.div>

        <motion.div
          className={styles.contentBox}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.24 }}
        >
          {story.blurb && story.blurb.trim() !== "" && (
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
        </motion.div>
      </div>

      <div className={styles.ctaWrap}>
        <motion.button
          type="button"
          onClick={handleCallToAction}
          className={styles.ctaButton}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.25 }}
          whileTap={{ scale: 0.96 }}
        >
          <span className={styles.star} aria-hidden="true">⭐</span>
          Read the full version
          <span className={styles.star} aria-hidden="true">⭐</span>
        </motion.button>
      </div>
    </motion.div>
  );
}
