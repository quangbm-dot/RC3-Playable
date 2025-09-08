import clsx from "clsx";
import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./WordHighlightPlayer.module.scss";
import { useDarkMode } from "../provider/DarkModeProvider";

type Word = { word: string; start: number; end: number };

interface Props {
  transcript: Word[];
  audioRef: React.RefObject<HTMLAudioElement>;
}

export function WordHighlightPlayer({ transcript, audioRef }: Props) {
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [furthestIndex, setFurthestIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const prevTimeRef = useRef(0);

  // Auto-scroll gating
  const autoScrollRef = useRef(true);                 // đang cho phép auto-scroll?
  const reenableTimerRef = useRef<number | null>(null); // timer bật lại
  const progScrollUntilRef = useRef(0);               // bỏ qua scroll events đến thời điểm này (ms)

  const { darkMode } = useDarkMode();

  // (Gợi ý tốt hơn O(n)): chuẩn bị mảng start/end để tìm nhanh
  const starts = useMemo(() => transcript.map(w => w.start), [transcript]);
  const ends = useMemo(() => transcript.map(w => w.end), [transcript]);

  const upperBound = (arr: number[], x: number) => {
    let lo = 0, hi = arr.length - 1, ans = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (arr[mid] <= x) { ans = mid; lo = mid + 1; } else hi = mid - 1;
    }
    return ans;
  };

  const findCurrent = (t: number) => {
    let lo = 0, hi = transcript.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (t < starts[mid]) hi = mid - 1;
      else if (t >= ends[mid]) lo = mid + 1;
      else return mid;
    }
    return -1;
  };

  // Tick ~20fps: đồng bộ theo currentTime
  useEffect(() => {
    const id = setInterval(() => {
      const t = audioRef.current?.currentTime ?? 0;
      const cur = findCurrent(t);
      setCurrentIndex(cur);
      setFurthestIndex(upperBound(ends, t)); // tua lùi sẽ tự giảm
      prevTimeRef.current = t;
    }, 50);
    return () => clearInterval(id);
  }, [audioRef, starts, ends]);

  // Lắng nghe "kéo tay" trên container để vô hiệu hóa auto-scroll 3s
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onUserScrollLike = () => {
      // Nếu là cuộn chương trình trong khoảng guard, bỏ qua
      if (performance.now() < progScrollUntilRef.current) return;

      autoScrollRef.current = false;
      if (reenableTimerRef.current) window.clearTimeout(reenableTimerRef.current);
      reenableTimerRef.current = window.setTimeout(() => {
        autoScrollRef.current = true;
        reenableTimerRef.current = null;
      }, 3000);
    };

    const opts: AddEventListenerOptions = { passive: true };
    el.addEventListener("wheel", onUserScrollLike, opts);
    el.addEventListener("touchstart", onUserScrollLike, opts);
    el.addEventListener("touchmove", onUserScrollLike, opts);
    el.addEventListener("scroll", onUserScrollLike, opts);

    return () => {
      el.removeEventListener("wheel", onUserScrollLike);
      el.removeEventListener("touchstart", onUserScrollLike);
      el.removeEventListener("touchmove", onUserScrollLike);
      el.removeEventListener("scroll", onUserScrollLike);
      if (reenableTimerRef.current) window.clearTimeout(reenableTimerRef.current);
    };
  }, []);

  // Auto-scroll (chỉ khi được phép & đang tua tiến)
  useEffect(() => {
    if (currentIndex < 0) return;
    if (!autoScrollRef.current) return;

    const t = audioRef.current?.currentTime ?? 0;
    if (t < prevTimeRef.current) return; // tua lùi: không auto-scroll

    const el = document.getElementById(`word-${currentIndex}`);
    if (el && containerRef.current) {
      // Guard ~500ms để bỏ qua scroll events phát sinh bởi cuộn mượt
      progScrollUntilRef.current = performance.now() + 500;
      el.scrollIntoView({ behavior: "smooth", block: "center", inline: "start" });
    }
  }, [currentIndex]);

  // Reset khi audio ended
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const onEnded = () => {
      setCurrentIndex(-1);
      setFurthestIndex(-1);
      prevTimeRef.current = 0;
      autoScrollRef.current = true; // bật lại cho lượt nghe tiếp theo
      progScrollUntilRef.current = 0;
      if (reenableTimerRef.current) { window.clearTimeout(reenableTimerRef.current); reenableTimerRef.current = null; }
    };
    a.addEventListener("ended", onEnded);
    return () => a.removeEventListener("ended", onEnded);
  }, [audioRef]);

  return (
    <div className="px-9">
      <div
        ref={containerRef}
        className={clsx(
          styles.content,
          "overflow-y-auto text-base sm:text-xl text-white font-medium"
        )}
        style={{ overscrollBehavior: "contain" }}
      >
        {transcript.map((w, i) => {
          const next = transcript[i + 1]?.word ?? "";
          const spacer = /^[,.;:!?)]/.test(next) ? "" : " ";
          return (
            <span
              key={i}
              id={`word-${i}`}
              className={clsx(
                styles.text,
                darkMode ? styles.white : styles.light,
                i <= furthestIndex && styles.highlighted
              )}
              onClick={() => {
                if (audioRef.current) audioRef.current.currentTime = w.start;
              }}
            >
              {w.word}
              {spacer}
            </span>
          );
        })}
      </div>
    </div>
  );
}
