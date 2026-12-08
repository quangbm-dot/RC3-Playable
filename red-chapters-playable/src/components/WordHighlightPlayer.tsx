import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import styles from "./WordHighlightPlayer.module.scss";
import { useDarkMode } from "../provider/DarkModeProvider";

type Word = {
  word: string;
  start: number;
  end: number;
};

interface Props {
  transcript: Word[];
  audioRef: React.RefObject<HTMLAudioElement>;
}

export function WordHighlightPlayer({ transcript, audioRef }: Props) {
  const [currentIndex, setCurrentIndex] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const { darkMode } = useDarkMode();

  useEffect(() => {
    const interval = setInterval(() => {
      const current = audioRef.current?.currentTime || 0;
      const index = transcript.findIndex(
        (w) => current >= w.start && current < w.end
      );
      if (index !== -1) setCurrentIndex(index);
    }, 50);
    return () => clearInterval(interval);
  }, [transcript, audioRef]); // thêm audioRef vào dependencies cho an toàn

  useEffect(() => {
    const el = document.getElementById(`word-${currentIndex}`);
    if (el && containerRef.current) {
      el.scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "start",
      });
    }
  }, [currentIndex]);

  return (
    <div className="px-6">
      <div
        ref={containerRef}
        className={clsx(
          styles.content,
          "overflow-y-auto text-base sm:text-xl text-white font-medium"
        )}
      >
        {transcript.map((w, i) => (
          <span
            key={i}
            id={`word-${i}`}
            className={clsx(
              styles.text,
              darkMode ? styles.white : styles.light,
              `inline-block mr-1 mb-1 transition-all duration-200 cursor-pointer ${
                i === currentIndex && styles.hightlight
                // ? styles.hightlight
                // : "text-gray-300"
              }`
            )}
            onClick={() => {
              if (audioRef.current) audioRef.current.currentTime = w.start;
            }}
          >
            {w.word}
          </span>
        ))}
      </div>
    </div>
  );
}
