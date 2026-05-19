import type { AppData, Story } from "../types";
import {
  motion,
  useTransform,
  useScroll,
  useSpring,
  useMotionValueEvent,
} from "framer-motion";
import "../styles/animations.css";
import { CONFIGS } from "../data/configs";
import { useState, useMemo, useRef, useEffect } from "react";
import clsx from "clsx";
import styles from "./DefaultView.module.scss";
import { RichText } from "./RichText";

interface MagazineViewProps {
  data: AppData;
  story: Story;
  onBack: () => void;
  onCallToAction: () => void;
}

const BG_COLOR = "#F2EADD";

function parseChapterHeader(raw: string, index: number): { number: string; subtitle: string } {
  const match = /Chapter\s+(\d+):\s*(.+)/i.exec(raw);
  if (match) {
    const num = parseInt(match[1], 10);
    return {
      number: String(num).padStart(2, "0"),
      subtitle: match[2].trim(),
    };
  }
  return {
    number: String(index + 1).padStart(2, "0"),
    subtitle: raw,
  };
}

export function MagazineView({
  data,
  story,
  onBack,
  onCallToAction,
}: MagazineViewProps) {
  const [headerImage, setHeaderImage] = useState(story.image);
  const [storyTitleImage, setStoryTitleImage] = useState<"visible" | "hidden">("visible");
  const { scrollY } = useScroll();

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

  const pagePaddingTop = CONFIGS.Layout.halfCoverBook.isUse ? "pt-[50vh]" : "pt-[30vh]";

  useMotionValueEvent(scrollY, "change", (latest) => {
    if (latest >= 400) {
      setHeaderImage(story.titleImage);
      setStoryTitleImage("hidden");
    } else {
      setHeaderImage(story.image);
      setStoryTitleImage("visible");
    }
  });

  const rawHeight = useTransform(scrollY, [0, 400], ["50vh", "10vh"]);
  const smoothHeight = useSpring(rawHeight, { damping: 20, stiffness: 100 });
  const scale = useSpring(useTransform(scrollY, [0, 200], [1, 1]), {
    damping: 20,
    stiffness: 100,
  });

  const titleOpacity = useTransform(scrollY, [0, 100], [1, 0]);
  const titleY = useTransform(scrollY, [0, 100], [0, -20]);

  const progress = useTransform(scrollY, [0, 400], [0, 1]);
  const ribbonScale = useSpring(useTransform(progress, [0, 1], [0.3, 0]), {
    damping: 20,
    stiffness: 100,
  });
  const ribbonX = useSpring(useTransform(progress, [0, 1], [-3, -12]));
  const ribbonY = useSpring(useTransform(progress, [0, 1], [-3, -6]));

  CONFIGS.Layout.halfCoverBook.isUse = true;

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
          rawTitle: header,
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
        rawTitle: `Chapter ${idx + 1}:`,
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
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = textToCopy;
        textArea.style.position = "absolute";
        textArea.style.left = "-999999px";
        textArea.style.top = "-999999px";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand("copy");
        textArea.remove();
      }
    } catch (err) {
      console.warn("Copy failed (non-fatal):", err);
    } finally {
      onCallToAction();
    }
  };

  return (
    <motion.div
      className={`min-h-screen w-screen ${pagePaddingTop}`}
      style={{ backgroundColor: BG_COLOR }}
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

      {CONFIGS.Layout.Options.isHasNav && (
        <motion.div
          className="sticky top-0 z-20 shadow-sm"
          style={{ backgroundColor: BG_COLOR }}
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <div className="flex items-center justify-between top-0 left-0 right-0 p-2">
            <div className="flex items-center gap-4">
              <motion.button
                onClick={onBack}
                className="rounded-full bg-black/80 text-white text-xl py-2 px-6 flex items-center gap-2"
              >
                ←
              </motion.button>
              <motion.img
                src={data.appIcon}
                alt={data.appName}
                className="h-12 w-12 rounded-xl"
              />
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-black">
                  {data.appName}
                </h1>
                <p className="text-gray-700 text-sm sm:text-base">{data.appSubtitle}</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Bottom gradient fade to cream */}
      <div
        className="fixed h-[20vh] bottom-0 left-0 right-0 z-9 inset-x-0"
        style={{
          background: `linear-gradient(to top, ${BG_COLOR} 0%, rgba(242, 234, 221, 0) 100%)`,
        }}
      />

      {/* ===== Story Header Image ===== */}
      {CONFIGS.Layout.halfCoverBook.isUse && (
        <motion.div
          className="fixed top-0 left-0 right-0 z-10 overflow-hidden"
          style={{ height: smoothHeight }}
        >
          <motion.img
            src={headerImage}
            alt={story.name}
            className="h-full w-full object-cover"
            style={{ scale }}
          />

          <div className={clsx(styles.storyTitle_Wrap, storyTitleImage)}>
            <motion.img src={story.storyTitle} alt="" className={clsx(styles.storyTitle)} />
          </div>

          <div className={clsx(styles.ribbon_wrap)}>
            <motion.img
              src={story.ribbon}
              alt=""
              className={clsx(styles.ribbon)}
              style={{ scale: ribbonScale, x: ribbonX, y: ribbonY }}
            />
          </div>

          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/20" />

          <motion.h1
            className="absolute bottom-0 left-0 right-0 text-3xl sm:text-5xl font-semibold text-center my-3 px-4 text-white"
            style={{ opacity: titleOpacity, y: titleY }}
          >
            {story.name}
          </motion.h1>
        </motion.div>
      )}

      {/* ===== Chapter Content ===== */}
      <motion.div
        className="mx-auto max-w-3xl px-6 pb-40 z-10 pt-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.2 }}
      >
        <div className="mb-10 text-lg sm:text-xl leading-normal text-[#3d1d0a] text-justify italic border-l-4 border-black/60 pl-4 space-y-4">
          {story.blurb.split("\n").map((paragraph, index) => (
            <motion.p
              key={`blurb-${index}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.3 + index * 0.05 }}
            >
              <RichText text={paragraph} />
            </motion.p>
          ))}
        </div>

        {chapters.map((ch, ci) => {
          const hasHeader = ch.rawTitle.trim() !== "";
          const { number, subtitle } = parseChapterHeader(ch.rawTitle, ci);
          const bodyParagraphs = ch.body.split("\n");

          return (
            <section
              key={`ch-${ci}`}
              className="w-full pt-12"
              ref={(el) => {
                chapterRefs.current[ci] = el;
              }}
            >
              {ci > 0 && hasHeader && (
                <div className="flex items-center gap-4 mb-10">
                  <div className="h-px flex-1 bg-black/30" />
                  <span className="text-black/50 text-xs tracking-[0.3em] uppercase">
                    * * *
                  </span>
                  <div className="h-px flex-1 bg-black/30" />
                </div>
              )}

              {CONFIGS.Story.isShowChapterText && hasHeader && (
                <motion.div
                  className="mb-8 flex items-baseline gap-5 flex-wrap"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                >
                  <span
                    className="text-6xl sm:text-8xl font-bold text-black leading-none"
                    style={{ fontFamily: "Merriweather, Georgia, serif" }}
                  >
                    {number}
                  </span>
                  <div className="flex flex-col">
                    <span className="text-xs sm:text-sm tracking-[0.4em] uppercase text-black/60">
                      Chapter
                    </span>
                    <h2
                      className="text-xl sm:text-3xl font-semibold text-black"
                      style={{ fontFamily: "Merriweather, Georgia, serif" }}
                    >
                      {subtitle}
                    </h2>
                  </div>
                </motion.div>
              )}

              <div className="space-y-4 text-lg sm:text-xl leading-[1.7] text-justify text-black">
                {bodyParagraphs.map((paragraph, index) => {
                  if (!paragraph.trim()) return null;
                  const startsWithMarker = paragraph.startsWith("*");
                  const isFirst = index === 0 && !startsWithMarker;
                  if (isFirst) {
                    const firstChar = paragraph.charAt(0);
                    const rest = paragraph.slice(1);
                    return (
                      <motion.p
                        key={`ch-${ci}-p-${index}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: 0.1 + index * 0.05 }}
                      >
                        <span
                          className="float-left text-6xl sm:text-7xl font-bold leading-[0.85] pr-2 pt-1 text-black"
                          style={{ fontFamily: "Merriweather, Georgia, serif" }}
                        >
                          {firstChar}
                        </span>
                        <RichText text={rest} />
                      </motion.p>
                    );
                  }
                  return (
                    <motion.p
                      key={`ch-${ci}-p-${index}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 0.1 + index * 0.05 }}
                    >
                      <RichText text={paragraph} />
                    </motion.p>
                  );
                })}
              </div>
            </section>
          );
        })}
      </motion.div>

      {/* ===== CTA Button ===== */}
      <motion.div
        className={clsx(
          styles.CTA_Button,
          "fixed bottom-0 left-0 right-0 z-10 text-center"
        )}
        style={{
          background: `linear-gradient(to top, ${BG_COLOR} 0%, rgba(242, 234, 221, 0.8) 60%, rgba(242, 234, 221, 0.1) 100%)`,
        }}
      >
        <motion.div
          onClick={handleCallToAction}
          className={clsx(
            styles.CTA_btns_inner,
            "px-8 sm:px-12 py-2 sm:py-4 text-xl sm:text-4xl font-semibold text-black rounded-xl mx-6 cursor-pointer"
          )}
          style={{
            background: "linear-gradient(180deg, #FFE27A 0%, #F5C043 100%)",
            boxShadow: "0 6px 14px rgba(180, 140, 20, 0.35)",
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          CONTINUE READING
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
