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
import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import styles from "./DefaultView.module.scss";
import { RichText } from "./RichText";
import { InteractiveBody } from "./ChoiceCard";
import { useInteractiveStory } from "./useInteractiveStory";
import { EndCard } from "./EndCard";
import { useTitleBottom } from "./useTitleBottom";
import type { InteractiveNode } from "../data/interactiveTypes";
import { useStoryTracker } from "./useStoryTracker"; // <-- 1. IMPORT HOOK BẠN VỪA TẠO
import { SnowOverlay } from "./SnowOverlay";
import { ChristmasCtaButton } from "./ChristmasCtaButton";
import { seasonalEffectFor } from "../data/seasonalEffects";

import { coverFocusFor } from "../data/coverFocus";
import { useAutoScroll } from "./useAutoScroll";
interface DefaultViewProps {
  data: AppData;
  story: Story;
  onBack: () => void;
  onCallToAction: () => void;
  /** Type M: slowly auto-scroll while the reader is idle. */
  autoScroll?: boolean;
}

export function DefaultView({
  data,
  story,
  onBack,
  onCallToAction,
  autoScroll = false,
}: DefaultViewProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  useAutoScroll(autoScroll, contentRef);
  // <-- 2. GỌI HOOK: Lấy toàn bộ dữ liệu chapters, refs, sự kiện CTA và debug tool
  const { chapters, chapterRefs, handleCallToAction, handleUserInteraction, debug } = useStoryTracker(story, onCallToAction);

  // --- Giữ lại các State & Biến phục vụ riêng cho UI/Animation của DefaultView ---
  const [headerImage, setHeaderImage] = useState(story.image);
  const [storyTitleImage, setStoryTitleImage] = useState<"visible" | "hidden">("visible");
  const titleBottom = useTitleBottom(story.storyTitle);
  // Type A: at most 4 interactive cards; answering the 4th shows the end card.
  const interactive = useInteractiveStory(story, { maxInteractives: 4 });
  // Choosing an interactive option only writes the story (unlimited, no store).
  const handlePick = (node: InteractiveNode, optionId: string) => {
    interactive.pick(node.id, optionId);
  };
  // The other options of a decided card are locked: tapping one opens the store (CTA).
  const handleLockedTap = () => handleCallToAction("locked_option");
  const { scrollY } = useScroll();

  let wrapperClassList: string = "";
  let textColorClassList: string = "";
  let pagePaddingTop = CONFIGS.Layout.halfCoverBook.isUse ? "pt-[50vh]" : "pt-[30vh]";
  let CTAButtonOverlay = `from-black/100 via-black/80 to-black/10`;
  // Christmas look (snow + decorated CTA) for stories listed in data/seasonalEffects.ts, dark mode only.
  const isSnow = CONFIGS.Layout.Options.isUseDarkMode && seasonalEffectFor(story) === "snow";
  // Snow only welcomes the reader: once they scroll down to read it fades out and stays off.
  const [snowPhase, setSnowPhase] = useState<"on" | "fading" | "off">("on");
  useEffect(() => {
    if (snowPhase !== "fading") return;
    const t = setTimeout(() => setSnowPhase("off"), 900);
    return () => clearTimeout(t);
  }, [snowPhase]);

  useMotionValueEvent(scrollY, "change", (latest) => {
    if (isSnow && snowPhase === "on" && latest > 60) setSnowPhase("fading");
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

  if (CONFIGS.Layout.Options.isUseDarkMode) {
    CONFIGS.Layout.V10_Layout.isUse ? "bg-black" : "light:bg-gray-900";
    textColorClassList = "text-white";
  } else {
    wrapperClassList = "bg-white";
    textColorClassList = "text-gray-800";
    CTAButtonOverlay = `from-white/100 via-white/80 to-white/10`;
  }

  CONFIGS.Layout.halfCoverBook.isUse = true;

  if (CONFIGS.Layout.V18_Layout.isUse) {
    CONFIGS.Layout.halfCoverBook.isUse = false;
    pagePaddingTop = "pt-[0]";
  }

  const progress = useTransform(scrollY, [0, 400], [0, 1]);
  const ribbonScale = useSpring(useTransform(progress, [0, 1], [0.3, 0]), {
    damping: 20,
    stiffness: 100,
  });
  const ribbonX = useSpring(useTransform(progress, [0, 1], [-3, -12]));
  const ribbonY = useSpring(useTransform(progress, [0, 1], [-3, -6]));

  return (
    <motion.div
      className={`min-h-screen w-screen ${wrapperClassList} ${pagePaddingTop}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
    >
      {/* ===== TESTER DEBUG TOOL (Dùng data từ Hook) ===== */}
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
              <motion.button
                onClick={onBack}
                className="rounded-full bg-black/50 text-white text-xl py-2 px-6 flex items-center gap-2"
                whileTap={{ scale: 0.95 }}
              >
                ←
              </motion.button>
              <motion.img src={data.appIcon} alt={data.appName} className="h-12 w-12 rounded-xl" />
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{data.appName}</h1>
                <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">{data.appSubtitle}</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* ===== Half Cover Header ===== */}
      {CONFIGS.Layout.halfCoverBook.isUse && (
        <motion.div className="fixed top-0 left-0 right-0 z-10 overflow-hidden" style={{ height: smoothHeight }}>
          <motion.img src={headerImage} alt={story.name} className="h-full w-full object-cover" style={{ scale, objectPosition: headerImage === story.image ? coverFocusFor(story) : undefined }} />
          {CONFIGS.Layout.V10_Layout.isUse && (
            <div className={clsx(styles.storyTitle_Wrap, styles[storyTitleImage])} style={{ bottom: titleBottom }}>
              <motion.img src={story.storyTitle} alt="" className={clsx(styles.storyTitle)} />
            </div>
          )}
          {CONFIGS.Layout.V10_Layout.isUse && (
            <div className={clsx(styles.ribbon_wrap)}>
              <motion.img src={story.ribbon} alt="" className={clsx(styles.ribbon)} style={{ scale: ribbonScale, x: ribbonX, y: ribbonY }} />
            </div>
          )}
          <div className={`absolute inset-0 bg-gradient-to-t ${CONFIGS.Layout.V10_Layout.isUse ? "from-black/100 via-black/10 to-black/30" : "from-black/80 via-black/20 to-black/30"}`} />
          {/* Seasonal snow over the cover header only, so the reading area stays clean (data/seasonalEffects.ts) */}
          {isSnow && snowPhase !== "off" && <SnowOverlay mode="container" fading={snowPhase === "fading"} />}
          <motion.h1 className="absolute bottom-0 left-0 right-0 text-3xl sm:text-5xl font-semibold text-center my-3 px-4 text-white" style={{ opacity: titleOpacity, y: titleY }}>
            {story.name}
          </motion.h1>
        </motion.div>
      )}

      {/* ===== Chapter Content ===== */}
      {/* LƯU Ý: Ở đây không cần onClick hay onTouchEnd nữa vì Hook đã lắng nghe sự kiện Click/Touch toàn diện trên Document */}
      <motion.div 
        ref={contentRef}
        className={`mx-auto max-w-3xl px-6 pb-40 z-10 pt-10 ${CONFIGS.Layout.fullCorverBook.isUse ? "relative text-white" : ""}`}
        onTouchEnd={handleUserInteraction} // <-- BẮT SỰ KIỆN CHẠM TOÀN BỘ KHU VỰC NỘI DUNG
        >
        {CONFIGS.Layout.V10_Layout.isUse && (
          <div className="space-y-4 text-lg sm:text-xl leading-normal text-[#FDDD8E] text-justify mb-6">
            {story.blurb.split("\n").map((paragraph, index) => (
              <p key={`blurb-${index}`}><RichText text={paragraph} /></p>
            ))}
          </div>
        )}

        {/* Vòng lặp map Chapters lấy từ Hook */}
        {chapters.map((ch, ci) => (
          <section
            key={`ch-${ci}`}
            className="w-full pt-12"
            style={interactive.chapterHidden(ci) ? { display: "none" } : undefined}
            // ĐĂNG KÝ REF: Truyền el vào mảng Ref của Hook để nhận diện vị trí scroll
            ref={(el) => { chapterRefs.current[ci] = el; }}
          >
            {CONFIGS.Story.isShowChapterText && ch.title.trim() !== "" && (
              <h2 className={clsx("mb-6 text-3xl font-bold dark:text-white", CONFIGS.Layout.fullCorverBook.isUse ? "text-white" : "text-gray-900")}>
                {ch.title}
              </h2>
            )}
            <div className={clsx("space-y-4 text-lg sm:text-xl leading-normal text-justify", textColorClassList)}>
              {interactive.has(ci) ? (
                <InteractiveBody
                  items={interactive.itemsFor(ci)}
                  theme="A"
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
      </motion.div>

      <EndCard show={interactive.ended} onCta={() => handleCallToAction("end_card")} />

      {/* ===== CTA Button ===== */}
      <motion.div
        className={clsx(styles.CTA_Button, "fixed bottom-0 left-0 right-0 z-10 text-center bg-gradient-to-t", CTAButtonOverlay)}
        style={isSnow ? { animation: "none" } : undefined} // the Christmas button has its own pulse
      >
        {isSnow ? (
          // Christmas artwork button (data/seasonalEffects.ts)
          <motion.div onClick={handleCallToAction} className="mx-3 cursor-pointer" whileTap={{ scale: 0.95 }}>
            <ChristmasCtaButton variant="yellow" />
          </motion.div>
        ) : (
          <motion.div
            onClick={handleCallToAction} // <-- KÍCH HOẠT HÀM CTA TỪ HOOK
            className={clsx(styles.CTA_btns_inner, "px-8 sm:px-12 py-2 sm:py-4 text-xl sm:text-4xl font-semibold text-black bg-yellow-300 rounded-xl mx-6 cursor-pointer")}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            CONTINUE READING
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}