import { useEffect, useState } from "react";
import { FaPlay, FaPause, FaHeadphones, FaBook } from "react-icons/fa";
import { MdReplay10, MdForward10 } from "react-icons/md";
import clsx from "clsx";
import styles from "./AudioPlayerCustom.module.scss";
import tutorial from "../assets/Tutorial/hand.png";

import { useDarkMode } from "../provider/DarkModeProvider";
import { CONFIGS } from "../data/configs";
import type { Story } from "../types";
import { TutorialOverlay } from "./TutorialOverlay";

function secondsToMMSS(sec = 0) {
  const m = Math.floor(sec / 60)
    .toString()
    .padStart(2, "0");
  const s = Math.floor(sec % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
}

interface AudioPlayerCustomProps {
  audioRef: React.RefObject<HTMLAudioElement>;
  story: Story;
  onCallToAction?: () => void;
}

export function AudioPlayerCustom({ audioRef, onCallToAction, story }: AudioPlayerCustomProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [showTutorial, setShowTutorial] = useState(true);            // ⬅️ thêm

  const [duration, setDuration] = useState(0);
  const { darkMode } = useDarkMode();

  useEffect(() => {
    if (isPlaying && showTutorial) setShowTutorial(false);
  }, [isPlaying, showTutorial]);

  // 1) Attach listeners + immediately grab metadata if already loaded
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setCurrent(audio.currentTime);
    const onLoadedMeta = () => {
      setDuration(audio.duration);
      setCurrent(audio.currentTime);
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMeta);

    // if metadata arrived before listener, grab it now
    if (audio.readyState >= 1) {
      onLoadedMeta();
    }

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMeta);
    };
  }, [audioRef]);

  // 2) Sync play/pause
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
  }, [audioRef]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.paused ? audio.play() : audio.pause();
  };

  const seek = (delta: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.max(
      0,
      Math.min(audio.currentTime + delta, duration)
    );
    setCurrent(audio.currentTime);
  };

  const onChangeProgress = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = val;
    setCurrent(val);
  };

  return (
    <div className={clsx(styles.wrapper)}>
      {CONFIGS.Layout.V13_Layout.isUse && (<div className={clsx(styles.overlay)}></div>)}
      <div className={styles.controls}>
        {
          //#region V13 Layout
        }
        {CONFIGS.Layout.V13_Layout.isUse ? (
          <div className={styles.chapterHeader}>
            <div className={styles.chapterHeader_title}>
              <h3 className={styles.chapterHeader_title_name}>{story.name}</h3>
              <p className={styles.chapterHeader_title_chapter}>Chapter 1</p>
            </div>

            {showTutorial && <TutorialOverlay onDismiss={() => setShowTutorial(false)} />}

            <button onClick={togglePlay} className={styles.playBtn}>
              {/* Bong bóng hướng dẫn bám theo nút */}
              {showTutorial && (
                <div className={styles.tutorial}>
                  <span className={styles.tutorial_text}>Tap to Play Audio</span>
                  <img className={styles.tutorial_image} src={tutorial} alt="tutorial-hand" />
                </div>
              )}
              {isPlaying ? (
                <FaPause className={styles.playBtn_Icon} size={20} />
              ) : (
                <FaPlay className={styles.playBtn_Icon} size={20} />
              )}
            </button>
          </div>
        )

          :

          (<>
            {
              // #region Version 1
            }
            {CONFIGS.Layout.audioTransition.versions[0].isUse && (
              <>
                <button
                  onClick={() => seek(-10)}
                  className={clsx(styles.controlBtn)}
                >
                  <MdReplay10 size={24} />
                </button>
                <button onClick={togglePlay} className={styles.playBtn}>
                  {isPlaying ? <FaPause size={24} /> : <FaPlay size={24} />}
                </button>
                <button
                  onClick={() => seek(10)}
                  className={clsx(styles.controlBtn)}
                >
                  <MdForward10 size={24} />
                </button>
              </>
            )}
            {
              // #endregion
            }

            {
              // #region Version 2
            }
            {CONFIGS.Layout.audioTransition.versions[1].isUse && (
              <>
                <div className={clsx(styles.version_2)}>
                  <button onClick={togglePlay} className={styles.playBtn}>
                    {isPlaying ? <FaPause size={24} /> : <FaPlay size={24} />}
                  </button>
                  <button onClick={onCallToAction} className={styles.fullStoryBtn}>
                    <FaHeadphones size={24} color="#ececec" />
                    <p className={clsx(styles.fullStoryText)}>Full Stoies</p>
                  </button>
                </div>
              </>
            )}
            {
              // #endregion
            }
          </>)}
      </div>
      <div className={clsx(styles.progressBlock)}>
        <span
          className={clsx(
            styles.tracktime,
            darkMode ? styles.dark : styles.light
          )}
        >
          {secondsToMMSS(current)}
        </span>

        <div className={styles.progressContainer}>
          <div
            className={styles.progress_track_update}
            style={{ width: `${(current / (duration || 1)) * 100}%` }}
          />
          <input
            className={styles.progress}
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={current}
            onChange={onChangeProgress}
          />
        </div>

        <span
          className={clsx(
            styles.durationtime,
            darkMode ? styles.dark : styles.light
          )}
        >
          {secondsToMMSS(duration)}
        </span>
      </div>

      {
        //#region V13 CTA
      }
      <div className={styles.mediaCTA}>
        <button onClick={onCallToAction} className={styles.mediaCTA_Readmore}>
          <FaBook size={24} /> <p className={styles.mediaCTA_Readmore_text}>Read More</p>
        </button>
        <div style={{ width: 20 }}></div>
        <button onClick={onCallToAction} className={styles.fullSeriesBtn}>
          <FaHeadphones size={24} color="#000" />
          <p className={clsx(styles.fullStoryText)}>Full Series</p>
        </button>
      </div>
      {
        //#endregion V13 CTA
      }

    </div>
  );
}
