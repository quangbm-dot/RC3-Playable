import type { AppData, Story } from "../types";

import { motion } from "framer-motion";
import { CONFIGS } from "../data/configs";
import clsx from "clsx";
import styles from "./AudioView.module.scss";

import { WordHighlightPlayer } from "./WordHighlightPlayer";
import TranscriptPlayer from "./TranscriptPlayer";
import transcript from "../assets/Stories/test.clean.json";
import wordTranscript from "../assets/Stories/word_level_transcript.json";
import audioFile from "../assets/Stories/Test/test.mp3";
import { AudioPlayerCustom } from "./AudioPlayerCustom";
import { useRef } from "react";

interface AudioViewProps {
  data: AppData;
  story: Story;
  onCallToAction: () => void;
}

export function AudioView({ data, story, onCallToAction }: AudioViewProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  return (
    <div>
      <motion.div
        className={clsx(styles.wrapper)}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
      >
        {CONFIGS.Layout.fullCorverBook.isUse && (
          <motion.div
            className={clsx(styles.fullCoverBook)}
            style={{
              backgroundImage: `url(${story.image})`,
            }}
          ></motion.div>
        )}

        {
          //#endregion
        }

        {
          //#region Chapter Content
        }
        {/* Chapter Content */}
        <motion.div
          className={clsx(styles.content, `mx-auto max-w-3xl z-10`)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <div className={clsx(styles.banner)}>
            <img className={clsx(styles.image)} src={story.image} alt="" />
          </div>

          {
            //#region Text Hightlight
          }
          <audio
            ref={audioRef}
            src={audioFile}
            preload="metadata"
            style={{ display: "none" }}
          />

          <div className={clsx(styles.text)}>
            {CONFIGS.Layout.audioTransition.isWordHightlight && (
              <WordHighlightPlayer
                transcript={wordTranscript}
                audioRef={audioRef as React.RefObject<HTMLAudioElement>}
              />
            )}

            {CONFIGS.Layout.audioTransition.isParagraphHightlight && (
              <TranscriptPlayer transcript={transcript} audioSrc={audioFile} />
            )}
          </div>
          {
            //#endregion
          }

          {
            //#region Player Control
          }
          <AudioPlayerCustom
            audioRef={audioRef as React.RefObject<HTMLAudioElement>}
          />
          {
            //#endregion
          }

        </motion.div>
        {
          //#endregion
        }

        {
          //#region CTA Button
        }
        {/* CTA Button */}
        {/* <motion.div
          className={clsx(
            styles.CTA_Button,
            "fixed bottom-0 left-0 right-0 z-10 text-center"
          )}
          style={
            CONFIGS.Layout.Options.isUseBannerMode
              ? { backgroundColor: "rgba(0,0,0,1)" }
              : undefined
          }
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.1, delay: 0.2 }}
        >
          <motion.div
            onClick={onCallToAction}
            className=" px-8 sm:px-12 py-2 sm:py-4 text-xl sm:text-4xl font-semibold text-black bg-yellow-300 rounded-xl mx-6"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Continue Reading
          </motion.div>
        </motion.div> */}
        {
          //#endregion
        }
      </motion.div>
    </div>
  );
}
