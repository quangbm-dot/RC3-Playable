import { useEffect, useState } from "react";
import { FaPlay, FaPause } from "react-icons/fa";
import { MdReplay10, MdForward10 } from "react-icons/md";
import clsx from "clsx"; // bỏ comment nếu dùng module SCSS
import styles from "./AudioPlayerCustom.module.scss"; // bỏ comment nếu có file scss

function secondsToMMSS(seconds = 0) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

interface AudioPlayerCustomProps {
  audioRef: React.RefObject<HTMLAudioElement>;
}

export function AudioPlayerCustom({ audioRef }: AudioPlayerCustomProps) {
  // Sửa: Gán type cho ref
  //   const audioRef = useRef<HTMLAudioElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTimeUpdate = () => setCurrent(audio.currentTime);
    const onLoaded = () => setDuration(audio.duration);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoaded);
    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoaded);
    };
  }, []);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play();
      setIsPlaying(true);
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  // Khi nhấn nút tua
  const seek = (delta: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.max(
      0,
      Math.min(audio.currentTime + delta, duration)
    );
    setCurrent(audio.currentTime);
  };

  // Khi kéo thanh progress
  const onChangeProgress = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = val;
      setCurrent(val);
    }
  };

  // Sync play/pause khi user tự dừng audio (không phải qua nút)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
    };
  }, []);

  return (
    <div className={clsx(styles.wrapper)}>
      <div className={clsx(styles.progressBlock)}>
        <span className={clsx(styles.tracktime)}>{secondsToMMSS(current)}</span>
        <input
          className={clsx(styles.progress)}
          type="range"
          min={0}
          max={duration || 1}
          step={1}
          value={current}
          onChange={onChangeProgress}
        />
        <span className={clsx(styles.durationtime)}>{secondsToMMSS(duration)}</span>
      </div>
      <div className="flex items-center justify-center gap-6 mt-6 mb-2">
        <button
          onClick={() => seek(-10)}
          className="rounded-full bg-[#212c3c] text-purple-300 hover:bg-purple-600 p-2 transition"
          title="Rewind 10 seconds"
        >
          <MdReplay10 size={32} />
        </button>
        <button
          onClick={togglePlay}
          className="rounded-full bg-purple-600 text-white hover:bg-purple-800 p-4 text-2xl transition"
          style={{ boxShadow: "0 2px 16px #7722DF55" }}
        >
          {isPlaying ? <FaPause size={28} /> : <FaPlay size={28} />}
        </button>
        <button
          onClick={() => seek(10)}
          className="rounded-full bg-[#212c3c] text-purple-300 hover:bg-purple-600 p-2 transition"
          title="Forward 10 seconds"
        >
          <MdForward10 size={32} />
        </button>
      </div>
    </div>
  );
}
