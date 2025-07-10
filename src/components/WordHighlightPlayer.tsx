import { useEffect, useRef, useState } from "react";

type Word = {
  word: string;
  start: number;
  end: number;
};

interface Props {
  transcript: Word[];
  audioSrc: string;
}

export function WordHighlightPlayer({ transcript, audioSrc }: Props) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [currentIndex, setCurrentIndex] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  // Theo dõi thời gian và cập nhật từ đang đọc
  useEffect(() => {
    const interval = setInterval(() => {
      const current = audioRef.current?.currentTime || 0;
      const index = transcript.findIndex(
        (w) => current >= w.start && current < w.end
      );
      if (index !== -1) setCurrentIndex(index);
    }, 50);
    return () => clearInterval(interval);
  }, [transcript]);

  // Tự động scroll đến từ đang đọc
  useEffect(() => {
    const el = document.getElementById(`word-${currentIndex}`);
    if (el && containerRef.current) {
      el.scrollIntoView({ behavior: "smooth", block: "center", inline: "start" });
    }
  }, [currentIndex]);

  return (
    <div className="pb-24 px-4">
      <audio
        ref={audioRef}
        controls
        src={audioSrc}
        className="fixed bottom-60 left-0 w-full z-50 accent-purple-600 backdrop-blur-md px-4 py-2"
      />
<div
  ref={containerRef}
  className="mt-6 max-h-[60vh] overflow-y-auto text-lg sm:text-xl leading-relaxed text-white"
>
  {transcript.map((w, i) => (
    <span
      key={i}
      id={`word-${i}`}
      className={`inline-block mr-1 mb-1 transition-all duration-200 cursor-pointer ${
        i === currentIndex
          ? "bg-purple-600 text-white rounded px-1"
          : "text-gray-300"
      }`}
      onClick={() => {
        audioRef.current!.currentTime = w.start;
      }}
    >
      {w.word}
    </span>
  ))}
</div>

    </div>
  );
}
