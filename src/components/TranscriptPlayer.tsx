import { useEffect, useRef, useState } from "react";
// import clsx from "clsx";
// import styles from "./TranscriptPlayer.module.scss";
interface Line {
    start: string;
    end: string;
    text: string;
}

interface Props {
    transcript: Line[];
    audioSrc: string;
}

function toSeconds(time: string): number {
    const [min, sec] = time.split(":");
    return parseFloat(min) * 60 + parseFloat(sec);
}

export default function TranscriptPlayer({ transcript, audioSrc }: Props) {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [currentIndex, setCurrentIndex] = useState(-1);
    const refs = useRef<(HTMLParagraphElement | null)[]>([]);

    // Theo dõi currentTime để cập nhật dòng đang đọc
    useEffect(() => {
        const interval = setInterval(() => {
            const current = audioRef.current?.currentTime || 0;
            const index = transcript.findIndex(
                (line) =>
                    current >= toSeconds(line.start) && current < toSeconds(line.end)
            );
            setCurrentIndex(index);
        }, 100);

        return () => clearInterval(interval);
    }, [transcript]);

    // Scroll tới dòng đang đọc
    useEffect(() => {
        const el = refs.current[currentIndex];
        if (el) {
            el.scrollIntoView({
                behavior: "smooth",
                block: "center",
            });
        }
    }, [currentIndex]);

    return (
        <div className="flex flex-col h-full gap-4">
            <audio
                ref={audioRef}
                controls
                src={audioSrc}
                className="fixed bottom-20 left-0 w-full bg-transparent px-4 py-2 backdrop-blur-md z-50 accent-purple-600"
            />

            <div className="overflow-y-auto h-[300px] px-4 pb-8 space-y-4">
                {transcript.map((line, idx) => (
                    <p
                        key={idx}
                        ref={(el: HTMLParagraphElement | null) => {
                            refs.current[idx] = el;
                        }}
                        className={`transition-all duration-300 leading-relaxed text-base sm:text-lg ${idx === currentIndex
                            ? "text-white font-semibold bg-purple-600 rounded px-2 py-1"
                            : "text-gray-300"
                            }`}
                    >
                        {line.text}
                    </p>
                ))}
            </div>
        </div>
    );
}
