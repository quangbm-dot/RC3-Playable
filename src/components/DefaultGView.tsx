// @ts-nocheck -- WIP: Type G view chưa hoàn thiện (return <div/> rỗng). Bỏ dòng này khi đã dựng xong JSX.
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
import { useState, useMemo, useRef, useEffect } from "react";
import clsx from "clsx";
import styles from "./DefaultView.module.scss";
import tutorialImg from "../assets/cover/tutorial.png";
import { RichText } from "./RichText";
import { div } from "framer-motion/client";

interface DefaultGViewProps {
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

export function DefaultGView({
  data,
  story,
  onBack,
  onCallToAction,
}: DefaultGViewProps) {
  const [headerImage, setHeaderImage] = useState(story.image);
  const [storyTitleImage, setStoryTitleImage] = useState<"visible" | "hidden">("visible");
  const [hasInteracted, setHasInteracted] = useState(false);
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
    <div></div>
  );
}
