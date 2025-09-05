// TranscriptPlayer.tsx
import React, { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import styles from "./TranscriptPlayer.module.scss"

interface Line {
  start: string; // e.g. "00:05"
  end:   string; // e.g. "00:10"
  text:  string;
}

interface TranscriptPlayerProps {
  transcript: Line[];
  audioRef:   React.RefObject<HTMLAudioElement>;
}

function toSeconds(time: string): number {
  const [min, sec] = time.split(":").map(parseFloat);
  return min * 60 + sec;
}

export function TranscriptPlayer({
  transcript,
  audioRef,
}: TranscriptPlayerProps) {
  const [currentIndex, setCurrentIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  // 1. Track currentTime → highlight proper paragraph
  useEffect(() => {
    const interval = setInterval(() => {
      const now = audioRef.current?.currentTime ?? 0;
      const idx = transcript.findIndex(
        (line) => now >= toSeconds(line.start) && now < toSeconds(line.end)
      );
      setCurrentIndex(idx);
    }, 100);

    return () => clearInterval(interval);
  }, [transcript, audioRef]);

  // 2. Scroll the active paragraph into view
  useEffect(() => {
    const el = document.getElementById(`para-${currentIndex}`);
    if (el && containerRef.current) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [currentIndex]);

  return (
    <div
      ref={containerRef}
      className={clsx(styles.content, "overflow-y-auto h-full px-6 pb-8 space-y-4")}
    >
      {transcript.map((line, idx) => (
        <p
          key={idx}
          id={`para-${idx}`}
          className={clsx(styles.text,
            `
            transition-all duration-200 leading-relaxed 
            text-base sm:text-lg cursor-pointer`,
            idx === currentIndex && styles.hightlight
          )}
          onClick={() => {
            if (audioRef.current) {
              audioRef.current.currentTime = toSeconds(line.start);
            }
          }}
        >
          {line.text}
        </p>
      ))}
    </div>
  );
}
