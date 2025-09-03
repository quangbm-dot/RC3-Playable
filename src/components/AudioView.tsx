import { useRef } from "react";
import { motion } from "framer-motion";
// import clsx from "clsx";
import { WordHighlightPlayer } from "./WordHighlightPlayer";

// hightlight theo đoạn
import transcript from "../assets/Stories/test.clean.json";


// hightlight theo từ
import wordTranscript from "../assets/Stories/word_level_transcript.json";


// file audio
import audioFile from "../assets/Stories/Test/test.mp3";


import { AudioPlayerCustom } from "./AudioPlayerCustom";
import { CONFIGS } from "../data/configs";
import type { AppData, Story } from "../types";
import styles from "./AudioView.module.scss";
import { TranscriptPlayer } from "./TranscriptPlayer";
import { useDarkMode } from "../provider/DarkModeProvider";
import clsx from "clsx";

interface AudioViewProps {
  data: AppData;
  story: Story;
  onCallToAction?: () => void;
}

export function AudioView({ story, onCallToAction }: AudioViewProps) {
  // Option 1: non‐null assertion so TS sees RefObject<HTMLAudioElement>
  const audioRef = useRef<HTMLAudioElement>(null!);
  const { darkMode, toggleDarkMode } = useDarkMode();

  return (
    <motion.div
      className={clsx(styles.wrapper, darkMode ? styles.dark : styles.light)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
    >
      {/* optional blurred full‐cover backdrop */}
      {CONFIGS.Layout.fullCorverBook.isUse && (
        <motion.div
          className={styles.fullCoverBook}
          style={{ backgroundImage: `url(${story.image})` }}
        />
      )}
      <div className={clsx(styles.layout)}>
        {
          // #region DarkMode Btn
        }
        {CONFIGS.Layout.audioTransition.isShowDarkModeBtn && (
          <button
            onClick={toggleDarkMode}
            className={clsx(
              styles.darkmode,
              `      flex items-center gap-2
          px-4 py-1
          rounded-full
          bg-gray-200 text-gray-600
          dark:bg-gray-700 dark:text-gray-300
          transition-colors duration-200`
            )}
          >
            {darkMode ? (
              // Sun icon khi đang DarkMode
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 
                 6.364l-.707-.707M6.343 6.343l-.707-.707
                 m12.728 0l-.707.707M6.343 17.657l-.707.707
                 M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            ) : (
              // Moon icon khi đang LightMode
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M20.354 15.354A9 9 0
                 018.646 3.646 9.003 9.003 0
                 0012 21a9.003 9.003 0
                 008.354-5.646z"
                />
              </svg>
            )}
            <span className="font-medium">{darkMode ? "Light" : "Dark"}</span>
          </button>
        )}
        {
          // #endregion
        }

        <div
          className={clsx(
            styles.content,
            darkMode ? styles.dark : styles.light
          )}
        >
          {/* LEFT COLUMN: cover thumbnail */}
          <div className={styles.banner}>
            <img className={styles.image} src={story.image} alt={story.name} />
          </div>

          {/* RIGHT COLUMN: title, text, divider, controls */}
          <div className={styles.right}>
            <div className={styles.title}>{story.name}</div>

            <div className={styles.textContainer}>
              {CONFIGS.Layout.audioTransition.isWordHightlight && (
                <WordHighlightPlayer
                  transcript={wordTranscript}
                  audioRef={audioRef}
                />
              )}
              {CONFIGS.Layout.audioTransition.isParagraphHightlight && (
                <TranscriptPlayer transcript={transcript} audioRef={audioRef} />
              )}
            </div>

            {/* <div className={styles.divider} /> */}

            <AudioPlayerCustom audioRef={audioRef} onCallToAction={onCallToAction} />
          </div>

          {/* hidden audio element */}
          <audio
            ref={audioRef}
            src={audioFile}
            preload="metadata"
            style={{ display: "none" }}
          />
        </div>
      </div>
    </motion.div>
  );
}
