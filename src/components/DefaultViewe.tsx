import type { AppData, Story } from "../types";
import {
  motion,
  useTransform,
  useScroll,
  useSpring,
  useMotionValueEvent,
} from "framer-motion";
import "../styles/animations.css";
//import imgcontents from "../assets/v23_rc2/crimson-wolf-the-rejected-mate-remove-v8.png";
import { CONFIGS } from "../data/configs";
import { useState, useMemo } from "react";
import clsx from "clsx";
import styles from "./DefaultView.module.scss";

interface DefaultViewProps {
  data: AppData;
  story: Story;
  onBack: () => void;
  onCallToAction: () => void;
}

function toRoman(num: number): string {
  const pairs: Array<[number, string]> = [
    [1000, "M"],
    [900, "CM"],
    [500, "D"],
    [400, "CD"],
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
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

export function DefaultView({
  data,
  story,
  onBack,
  onCallToAction,
}: DefaultViewProps) {
  const [headerImage, setHeaderImage] = useState(story.image);
  const [storyTitleImage, setStoryTitleImage] = useState<"visible" | "hidden">(
    "visible"
  );
  const { scrollY } = useScroll();
  let wrapperClassList: string = "";
  let textColorClassList: string = "";
  let pagePaddingTop = CONFIGS.Layout.halfCoverBook.isUse ? "pt-[50vh]" : "pt-[30vh]";
  let CTAButtonOverlay = `from-black/100 via-black/80 to-black/10`;


  useMotionValueEvent(scrollY, "change", (latest) => {
    if (latest >= 400) {
      setHeaderImage(story.titleImage);
      setStoryTitleImage("hidden");
    } else {
      setHeaderImage(story.image);
      setStoryTitleImage("visible");
    }
  });

  // height: 50vh -> 10vh khi scroll từ 0 -> 400px
  const rawHeight = useTransform(scrollY, [0, 400], ["50vh", "10vh"]);
  const smoothHeight = useSpring(rawHeight, { damping: 20, stiffness: 100 });
  const scale = useSpring(useTransform(scrollY, [0, 200], [1, 1]), {
    damping: 20,
    stiffness: 100,
  });

  const titleOpacity = useTransform(scrollY, [0, 100], [1, 0]);
  const titleY = useTransform(scrollY, [0, 100], [0, -20]);

  //#region SetV10Layout
  if (CONFIGS.Layout.V10_Layout.isUse) {
    // giữ nguyên, nếu sau này cần set thêm
  }


  // #region DarkmodeClassList
  if (CONFIGS.Layout.Options.isUseDarkMode) {
    CONFIGS.Layout.V10_Layout.isUse ? "bg-black" : "light:bg-gray-900";
    textColorClassList = "text-white"
  } else {
    wrapperClassList = "bg-white";
    textColorClassList = "text-gray-800";
    CTAButtonOverlay = `from-white/100 via-white/80 to-white/10`;
  }


  CONFIGS.Layout.halfCoverBook.isUse = true;



  if (CONFIGS.Layout.V18_Layout.isUse) {
    CONFIGS.Layout.halfCoverBook.isUse = false;
    pagePaddingTop = "pt-[0]"
  }


  const progress = useTransform(scrollY, [0, 400], [0, 1]);

  // scale từ 0.45 -> 0
  const ribbonScale = useSpring(useTransform(progress, [0, 1], [0.3, 0]), {
    damping: 20,
    stiffness: 100,
  });

  // offset cũng có thể chạy song song nếu muốn
  const ribbonX = useSpring(useTransform(progress, [0, 1], [-3, -12])); // ví dụ
  const ribbonY = useSpring(useTransform(progress, [0, 1], [-3, -6]));

  // ======= CHAPTERS: build danh sách từ story.chapterN =======
  const chapters = useMemo(() => {
    if (story.chapterHeaders && story.contentEachChapter) {
      return story.chapterHeaders.map((header, idx) => ({
        title: header,
        body: story.contentEachChapter[idx] || "",
      }));
    }

    // Fallback về logic cũ nếu không có mảng (để tránh lỗi code cũ)
    const entries = Object.entries(story)
      .filter(([k, v]) => /^chapter\d+$/i.test(k) && typeof v === "string" && v.trim().length)
      .sort((a, b) => {
        const na = parseInt(a[0].match(/\d+/)![0], 10);
        const nb = parseInt(b[0].match(/\d+/)![0], 10);
        return na - nb;
      });

    return entries.map(([_, body], idx) => ({
      title: `CHAPTER ${toRoman(idx + 1)}`,
      body: body as string,
    }));
  }, [story]);

  return (
    <motion.div
      className={`min-h-screen w-screen
        ${wrapperClassList}
        ${pagePaddingTop}
        `}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
    >
      {/* ===== Nav ===== */}
      {CONFIGS.Layout.Options.isHasNav && (
        <motion.div
          className={"bg-white dark:bg-gray-900 sticky top-0 z-20 shadow-sm"}
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <div className="flex items-center justify-between top-0 left-0 right-0 p-2">
            <div className="flex items-center gap-4">
              {/* Back Button */}
              <motion.button
                onClick={onBack}
                className="rounded-full bg-black/50 text-white text-xl py-2 px-6 flex items-center gap-2"
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.1 }}
                whileHover={{
                  scale: 1.05,
                  backgroundColor: "rgba(0, 0, 0, 0.7)",
                }}
                whileTap={{ scale: 0.95 }}
              >
                ←
              </motion.button>
              <motion.img
                src={data.appIcon}
                alt={data.appName}
                className="h-12 w-12 rounded-xl"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2 }}
              />
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                  {data.appName}
                </h1>
                <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
                  {data.appSubtitle}
                </p>
              </div>
            </div>

          </div>
          <div className="fixed h-[20vh] top-[60px] sm:top-[70px] left-0 right-0 z-9 inset-0 bg-gradient-to-t from-transparent to-white dark:to-gray-900" />
        </motion.div>
      )}

      {CONFIGS.Layout.Options.isUseBgGradient ? (
        <div className="fixed h-[20vh] bottom-0 left-0 right-0 z-9 inset-x-0 bg-gradient-to-t from-white dark:from-gray-900 to-transparent" />
      ) : (
        <div className="fixed h-[20vh] bottom-0 left-0 right-0 z-9 inset-x-0" />
      )}

      {/* ===== Story Banner ===== */}
      {CONFIGS.Layout.Options.isUseBannerMode && (
        <div
          className={clsx(styles.bannerMode)}
          style={{ backgroundImage: `url(${story.titleImage})` }}
        >
          <div className={clsx(styles.overlay)}></div>
        </div>
      )}

      {CONFIGS.Layout.fullCorverBook.isUse && (
        <motion.div
          className={clsx(styles.fullCoverBook)}
          style={{
            backgroundImage: `url(${story.image})`,
          }}
        >
          <div className={clsx(styles.overlay)} />
        </motion.div>
      )}

      {/* Story Header Image */}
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

          {/* Story Title */}
          {CONFIGS.Layout.V10_Layout.isUse && (
            <div className={clsx(styles.storyTitle_Wrap, storyTitleImage)}>
              <motion.img
                src={story.storyTitle}
                alt=""
                className={clsx(styles.storyTitle)}
              />
            </div>
          )}

          {/* Ribbon */}
          {CONFIGS.Layout.V10_Layout.isUse && (
            <div className={clsx(styles.ribbon_wrap)}>
              <motion.img
                src={story.ribbon}
                alt=""
                className={clsx(styles.ribbon)}
                style={{
                  scale: ribbonScale,
                  x: ribbonX,
                  y: ribbonY,
                }}
              />
            </div>
          )}

          <div
            className={`absolute inset-0 bg-gradient-to-t 
            ${CONFIGS.Layout.V10_Layout.isUse
                ? "from-black/100 via-black/10 to-black/30"
                : "from-black/80 via-black/20 to-black/30"
              }`}
          />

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
        className={`mx-auto max-w-3xl px-6 pb-40 z-10 pt-10 ${CONFIGS.Layout.fullCorverBook.isUse ? "relative text-white" : ""
          }`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.2 }}
      >



        {/* QuangBM
        <img src={imgcontents} alt="" /> */}

        {/* Blurb */}
        {CONFIGS.Layout.V10_Layout.isUse && (
          <div className="space-y-4 text-lg sm:text-xl leading-normal text-[#FDDD8E] text-justify mb-6">
            {story.blurb.split("\n").map((paragraph, index) => (
              <motion.p
                key={`blurb-${index}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.3 + index * 0.05 }}
              >
                {paragraph}
              </motion.p>
            ))}
          </div>
        )}

        {/* Render tất cả chương */}
        {chapters.map((ch, ci) => (
          <section key={`ch-${ci}`} className="w-full pt-12">
            {CONFIGS.Story.isShowChapterText && (
              <motion.h2
                className={clsx(
                  "mb-6 text-3xl font-bold dark:text-white",
                  CONFIGS.Layout.fullCorverBook.isUse ? "text-white" : "text-gray-900",
                  CONFIGS.Story.isChapterHasUnderLine ? "underline" : ""
                )}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
              >
                {ch.title}
              </motion.h2>
            )}

            <div
              className={clsx(
                "space-y-4 text-lg sm:text-xl leading-normal text-justify dark:text-gray-200",
                textColorClassList
              )}
            >
              {ch.body.split("\n").map((paragraph, index) => (
                <motion.p
                  key={`ch-${ci}-p-${index}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 + index * 0.05 }}
                >
                  {paragraph}
                </motion.p>
              ))}
            </div>
          </section>
        ))}
      </motion.div>

      {/* ===== CTA Button ===== */}
      <motion.div
        className={clsx(
          styles.CTA_Button,
          "fixed bottom-0 left-0 right-0 z-10 text-center bg-gradient-to-t",
          CTAButtonOverlay
        )}
        style={
          CONFIGS.Layout.Options.isUseBannerMode
            ? { backgroundColor: "rgba(0, 0, 0, 1)" }
            : undefined
        }
      >
        <motion.div
          onClick={onCallToAction}
          className={clsx(
            styles.CTA_btns_inner,
            " px-8 sm:px-12 py-2 sm:py-4 text-xl sm:text-4xl font-semibold text-black bg-yellow-300 rounded-xl mx-6"
          )}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          CONTINUE READING
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
