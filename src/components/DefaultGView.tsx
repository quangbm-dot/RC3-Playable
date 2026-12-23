// @ts-nocheck -- WIP: Type G view chưa hoàn thiện UI (return <div/> rỗng). Bỏ dòng này khi đã dựng xong JSX.
import type { AppData, Story } from "../types";
import {
  AnimatePresence,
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
import tutorialImg from "../assets/cover/tutorial.png";
import { RichText } from "./RichText";
import { useStoryTracker } from "./useStoryTracker"; // <-- IMPORT HOOK

interface DefaultGViewProps {
  data: AppData;
  story: Story;
  onBack: () => void;
  onCallToAction: () => void;
}

export function DefaultGView({
  data,
  story,
  onBack,
  onCallToAction,
}: DefaultGViewProps) {
  // <-- GỌI HOOK Ở ĐÂY (tracking + copy + chapters, giống A/B/C/D/H/I/K/L/M/N/O)
  const { chapters, chapterRefs, handleCallToAction, handleUserInteraction, debug } = useStoryTracker(story, onCallToAction);

  const [headerImage, setHeaderImage] = useState(story.image);
  const [storyTitleImage, setStoryTitleImage] = useState<"visible" | "hidden">("visible");
  const [hasInteracted, setHasInteracted] = useState(false);
  const { scrollY } = useScroll();

  let wrapperClassList: string = "";
  let textColorClassList: string = "";
  let pagePaddingTop = CONFIGS.Layout.halfCoverBook.isUse ? "pt-[50vh]" : "pt-[30vh]";
  let CTAButtonOverlay = `from-black/100 via-black/80 to-black/10`;

  useMotionValueEvent(scrollY, "change", (latest) => {
    if (latest > 6 && !hasInteracted) setHasInteracted(true);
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

  if (CONFIGS.Layout.V10_Layout.isUse) {
    // giữ nguyên, nếu sau này cần set thêm
  }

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
    <div></div>
  );
}
