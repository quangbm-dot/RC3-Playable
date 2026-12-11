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
import { useState } from "react";
import clsx from "clsx";
import styles from "./DefaultView.module.scss";
import { RichText } from "./RichText";
import { useStoryTracker } from "./useStoryTracker"; // <-- IMPORT HOOK
import { InteractiveBody } from "./ChoiceCard";
import { useInteractiveStory } from "./useInteractiveStory";
import { EndCard } from "./EndCard";
import { useTitleBottom } from "./useTitleBottom";
import type { InteractiveNode } from "../data/interactiveTypes";

import { coverFocusFor } from "../data/coverFocus";
interface LightViewProps {
  data: AppData;
  story: Story;
  onBack: () => void;
  onCallToAction: () => void;
}

const BG_COLOR = "#FFFFFF";

export function LightView({
  story,
  onCallToAction,
}: LightViewProps) {
  // <-- GỌI HOOK Ở ĐÂY
  const { chapters, chapterRefs, handleCallToAction, handleUserInteraction, debug } = useStoryTracker(story, onCallToAction);
  const interactive = useInteractiveStory(story, { maxInteractives: 4 });
  // Choosing an interactive option only writes the story (unlimited, no store).
  const handlePick = (node: InteractiveNode, optionId: string) => {
    interactive.pick(node.id, optionId);
  };
  // The other options of a decided card are locked: tapping one opens the store (CTA).
  const handleLockedTap = () => handleCallToAction("locked_option");

  const [headerImage, setHeaderImage] = useState(story.image);
  const [storyTitleImage, setStoryTitleImage] = useState<"visible" | "hidden">("visible");
  const titleBottom = useTitleBottom(story.storyTitle);
  const { scrollY } = useScroll();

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
  const scale = useSpring(useTransform(scrollY, [0, 200], [1, 1]), { damping: 20, stiffness: 100 });

  CONFIGS.Layout.halfCoverBook.isUse = true;

  return (
    <motion.div
      className={`min-h-screen w-screen ${pagePaddingTop}`}
      style={{ backgroundColor: BG_COLOR }}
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

      {/* ===== Nav & Background ===== */}
      {CONFIGS.Layout.Options.isHasNav && (
        <motion.div className="sticky top-0 z-20 shadow-sm" style={{ backgroundColor: BG_COLOR }}>
          {/* ... UI Nav giữ nguyên ... */}
        </motion.div>
      )}
      <div className="fixed h-[20vh] bottom-0 left-0 right-0 z-9 inset-x-0" style={{ background: `linear-gradient(to top, ${BG_COLOR} 0%, rgba(255, 255, 255, 0) 100%)` }} />

      {/* ===== Header Image ===== */}
      {CONFIGS.Layout.halfCoverBook.isUse && (
        <motion.div className="fixed top-0 left-0 right-0 z-10 overflow-hidden" style={{ height: smoothHeight }}>
          <motion.img src={headerImage} alt={story.name} className="h-full w-full object-cover" style={{ scale, objectPosition: headerImage === story.image ? coverFocusFor(story) : undefined }} />
          {CONFIGS.Layout.V10_Layout.isUse && (
            <div className={clsx(styles.storyTitle_Wrap, styles[storyTitleImage])} style={{ bottom: titleBottom }}>
              <motion.img src={story.storyTitle} alt="" className={clsx(styles.storyTitle)} />
            </div>
          )}
        </motion.div>
      )}

      {/* ===== Chapter Content ===== */}
      <motion.div
        className="mx-auto max-w-3xl px-6 pb-40 z-10 pt-10"
        // onClick={handleUserInteraction}
        onTouchEnd={handleUserInteraction}
      >
        <div className="space-y-4 text-lg sm:text-xl leading-normal text-gray-800 text-justify mb-6">
          {story.blurb.split("\n").map((paragraph, index) => (
            <p key={`blurb-${index}`}><RichText text={paragraph} /></p>
          ))}
        </div>

        {chapters.map((ch, ci) => (
          <section
            key={`ch-${ci}`}
            className="w-full pt-12"
            style={interactive.chapterHidden(ci) ? { display: "none" } : undefined}
            ref={(el) => { chapterRefs.current[ci] = el; }} // <-- GẮN REF TỪ HOOK
          >
            {CONFIGS.Story.isShowChapterText && ch.title.trim() !== "" && (
              <h2 className={clsx("mb-6 text-3xl font-bold text-black", CONFIGS.Story.isChapterHasUnderLine ? "underline" : "")}>
                {ch.title}
              </h2>
            )}
            <div className="space-y-4 text-lg sm:text-xl leading-normal text-justify text-black">
              {interactive.has(ci) ? (
                <InteractiveBody
                  items={interactive.itemsFor(ci)}
                  theme="B"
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
      <motion.div className={clsx(styles.CTA_Button, "fixed bottom-0 left-0 right-0 z-10 text-center")} style={{ background: `linear-gradient(to top, ${BG_COLOR} 0%, rgba(255, 255, 255, 0.8) 60%, rgba(255, 255, 255, 0.1) 100%)` }}>
        <motion.div
          onClick={handleCallToAction} // <-- GẮN HÀM TỪ HOOK
          className={clsx(styles.CTA_btns_inner, "px-8 sm:px-12 py-2 sm:py-4 text-xl sm:text-4xl font-semibold text-black rounded-xl mx-6 cursor-pointer")}
          style={{ background: "linear-gradient(180deg, #FFE27A 0%, #F5C043 100%)", boxShadow: "0 6px 14px rgba(180, 140, 20, 0.35)" }}
          whileTap={{ scale: 0.95 }}
        >
          CONTINUE READING
        </motion.div>
      </motion.div>
    </motion.div>
  );
}