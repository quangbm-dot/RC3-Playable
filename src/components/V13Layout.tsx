import { useRef } from "react";
import { motion } from "framer-motion";
import { WordHighlightPlayer } from "./WordHighlightPlayer";

import transcript from "../assets/Stories/test.clean.json";
import wordTranscript from "../assets/voices/subtitles-blood-moons-bargain-words-crop-edit.json";
import audioFile from "../assets/voices/blood-moons-bargain-voice_crop.mp3";

import { AudioPlayerCustom } from "./AudioPlayerCustom";
import { CONFIGS } from "../data/configs";
import type { AppData, Story } from "../types";
import styles from "./V13Layout.module.scss";
import { TranscriptPlayer } from "./TranscriptPlayer";
// import { useDarkMode } from "../provider/DarkModeProvider";
import clsx from "clsx";

interface V13LayoutProps {
    data: AppData;
    story: Story;
    onCallToAction?: () => void;
}

export function V13Layout({ onCallToAction, story }: V13LayoutProps) {
    // Option 1: non‐null assertion so TS sees RefObject<HTMLAudioElement>
    const audioRef = useRef<HTMLAudioElement>(null!);
    // const { darkMode, toggleDarkMode } = useDarkMode();

    return (
        <motion.div
            className={clsx(
                styles.mainContent
                // darkMode ? styles.dark : styles.light
            )}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
        >
            <div
                className={clsx(
                    // darkMode ? styles.dark : styles.light
                )}
            >
                {/* RIGHT COLUMN: title, text, divider, controls */}
                <div className={styles.right}>
                    {/* <div className={styles.title}>{story.name}</div> */}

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

                    <AudioPlayerCustom story={story} audioRef={audioRef} onCallToAction={onCallToAction} />
                </div>

                {/* hidden audio element */}
                <audio
                    ref={audioRef}
                    src={audioFile}
                    preload="metadata"
                    style={{ display: "none" }}
                />
            </div>
        </motion.div>
    );
}
