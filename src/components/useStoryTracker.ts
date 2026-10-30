import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import type { Story } from "../types";
import { trackEvent } from "../data/trackEvent";
import { useReadingEvents } from "./useReadingEvents";

// Hàm helper chuyển đổi số La Mã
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

export function useStoryTracker(story: Story, onCallToAction: () => void) {
  const codeToCopyRef = useRef<string>("");
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);

  // --- States cho Debug Tool ---
  const [inputValue, setInputValue] = useState("");
  const [confirmedCode, setConfirmedCode] = useState("");

  // --- 1. Tiền xử lý Data (Tách Chapters) ---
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

  // --- Reading events (read %, chapter_view, skip, time, idle, exit) for a story of 3 or 5 chapters ---
  const storySlug = String((story as unknown as { storyDataInApp?: string[] }).storyDataInApp?.[0] ?? story.name ?? "").split(":")[0];
  const readingNow = useReadingEvents({ story: storySlug, chapterRefs, totalChapters: chapters.length });

  // --- 2. Lắng nghe vị trí Scroll ---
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
            }
          }
        });
      },
      { root: null, rootMargin: "-20% 0px -60% 0px", threshold: 0 }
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

  // --- 3. Logic Copy Đồng Bộ ---
  const copySilentlyFallbackSync = useCallback((text: string) => {
    if (!text) return false;
    try {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-999999px";
      textArea.style.top = "-999999px";
      document.body.appendChild(textArea);

      textArea.focus();
      textArea.select();

      const successful = document.execCommand('copy');
      textArea.remove();

      if (successful) return true;

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).catch(err => console.warn(err));
        return true;
      }
      return false;
    } catch (err) {
      return false;
    }
  }, []);

  // --- 4. Handlers cho Tương tác ---
  // Bỏ async
  const handleUserInteraction = useCallback(() => {
    const textToCopy = codeToCopyRef.current;
    if (textToCopy) {
      const success = copyToClipboardPlayable(textToCopy);
      if (success) {
        setConfirmedCode(textToCopy);
        console.log("[Auto Copy] Chạm nội dung thành công:", textToCopy);
      }
    }
  }, []);


  const copyToClipboardPlayable = (text: string): boolean => {
    if (!text) return false;

    try {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-999999px";
      textArea.style.top = "-999999px";
      textArea.setAttribute("readonly", "");

      document.body.appendChild(textArea);

      textArea.focus();
      textArea.select();

      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);

      if (successful) {
        return true;
      }
    } catch (err) {
      console.warn("execCommand failed:", err);
    }


    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).catch(err => console.warn("Clipboard API failed", err));
      return true;
    }

    return false;
  };

  // Lắng nghe Global Touch/Click
  // useEffect(() => {
  //   document.addEventListener("touchend", handleUserInteraction);
  //   document.addEventListener("click", handleUserInteraction);
  //   return () => {
  //     document.removeEventListener("touchend", handleUserInteraction);
  //     document.removeEventListener("click", handleUserInteraction);
  //   };
  // }, [handleUserInteraction]);

  // `source` says which control was tapped: "cta_button" (default), "end_card", "locked_option", ...
  // (React passes the click event as first argument when used directly as onClick: that counts as the default)
  const handleCallToAction = (source?: unknown) => {
    const textToCopy = codeToCopyRef.current;
    let copied = false;
    if (textToCopy) {
      const success = copySilentlyFallbackSync(textToCopy);
      if (success) {
        copied = true;
        setConfirmedCode(textToCopy);
        console.log("[Auto Copy] Success:", textToCopy);
      }
    }
    trackEvent("cta_click", {
      source: typeof source === "string" ? source : "cta_button",
      ...readingNow(),
      copied,
    });
    onCallToAction();
  };

  // --- 5. Handlers cho Debug Tool ---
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

  return {
    chapters,
    chapterRefs,
    handleCallToAction,
    handleUserInteraction,
    // Trả về state của debug tool để gắn vào UI
    debug: {
      inputValue,
      setInputValue,
      confirmedCode,
      codeToCopyRef,
      handleConfirmCode,
      handleClearCode,
    }
  };
}