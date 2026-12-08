import { useState, useContext, useEffect } from "react";
import type { AppData, Story } from "../types";
import { StoryCard } from "./StoryCard";
import { StoryView } from "./StoryView";
import { AnimatePresence, motion } from "framer-motion";
import clsx from "clsx";
import styles from "./StorySelection.module.scss";
import { context } from "../provider/Provider";
import { CONFIGS } from "../data/configs";

interface StorySelectionProps {
  data: AppData;
  onCallToAction: () => void;
  typeOverride?: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'K' | 'L' | 'M' | 'N' | 'O';
  selectedStoryIndex?: number;
  // darkMode: boolean;
  // onDarkModeToggle: () => void;
}

export function StorySelection({
  data,
  onCallToAction,
  typeOverride,
  selectedStoryIndex = 0,
  // darkMode,
  // onDarkModeToggle,
}: StorySelectionProps) {
  const [selectedStory, setSelectedStory] = useState<Story | null>(data.stories[selectedStoryIndex] ?? data.stories[0]);
  const { webResponsiveStyle } = useContext(context);

  useEffect(() => {
    setSelectedStory(data.stories[selectedStoryIndex] ?? data.stories[0]);
  }, [selectedStoryIndex, data.stories]);

  CONFIGS.Dev.isDebug && console.log(webResponsiveStyle);

  const handleStoryClick = (story: Story) => {
    setSelectedStory(story);
  };

  const handleBack = () => {
    setSelectedStory(null);
  };

  return (
    <div className={clsx(styles.container ,"relative h-full")}>
      <AnimatePresence mode="popLayout">
        {selectedStory ? (
          <StoryView
            key={`story-view-${selectedStory.id}-${typeOverride ?? ''}`}
            data={data}
            story={selectedStory}
            onBack={handleBack}
            onCallToAction={onCallToAction}
            typeOverride={typeOverride}
            // darkMode={darkMode}
            // onDarkModeToggle={onDarkModeToggle}
          />
        ) : (
          <motion.div
            key="story-selection"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className={clsx(
              styles.wrapper,
              "min-h-screen h-screen w-screen bg-gray-100 dark:bg-gray-900"
            )}
          >
            <div
              className={clsx(
                styles.inner,
                "mx-auto h-full max-w-[820px] p-2 sm:p-4 flex flex-col justify-center items-center gap-6"
              )}
            >
              {/* Header */}
              <motion.div
                className={clsx(
                  styles.header,
                  "flex flex-col sm:flex-row items-center justify-center gap-4 w-full"
                )}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <div className="flex items-center gap-4">
                  <motion.img
                    src={data.appIcon}
                    alt={data.appName}
                    className="h-14 w-14 sm:h-24 sm:w-24 rounded-xl"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.2 }}
                  />
                  <div>
                    <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
                      {data.appName}
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 text-xl sm:text-2xl">
                      {data.appSubtitle}
                    </p>
                  </div>
                </div>

                {
                  //#region Tablet CTA Btn
                }
                {(webResponsiveStyle === "is-pc" ||
                  webResponsiveStyle === "is-tablet") && (
                    <div className={clsx(styles.header_btnCTA)}>
                      <motion.div
                        className="flex justify-center mt-auto"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                      >
                        <motion.button
                          onClick={onCallToAction}
                          className="ml-auto rounded-full bg-red-500 px-4 py-2 text-base font-semibold text-white shadow-lg transition-all animate-[scale_1s_ease-in-out_infinite]"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          Install Now
                        </motion.button>
                      </motion.div>
                    </div>
                  )}
                {
                  //#endregion
                }

                {
                  //#region Dark Mode Toggle
                }
                {/* Dark Mode Toggle */}
                {/* <motion.button
                  onClick={onDarkModeToggle}
                  className={clsx(styles.darkModeBtn, "rounded-full bg-gray-200 dark:bg-gray-700 p-2 text-gray-600 dark:text-gray-300 mr-5")}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {darkMode ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                    </svg>
                  )}
                </motion.button> */}
                {
                  //#endregion
                }
              </motion.div>

              {/* Title */}
              <motion.h2
                className="my-3 sm:my-6 text-center text-3xl sm:text-5xl font-bold text-purple-600 dark:text-red-500"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
              >
                {data.titleText}
              </motion.h2>

              {/* Stories Grid */}
              <motion.div
                className={clsx(
                  styles.storyContainer,
                  "story-grid mb-2 px-2 grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-[700px] mx-auto"
                )}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                {data.stories.map((story, index) => (
                  <motion.div
                    key={story.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * (index + 1) }}
                  >
                    <StoryCard
                      // index={index}
                      story={story}
                      onClick={handleStoryClick}
                    />
                  </motion.div>
                ))}
              </motion.div>

              {
                //#region Mobile CTA Btn
              }
              {webResponsiveStyle === "is-phone" && (
                <motion.div
                  className="flex justify-center mb-4 mt-auto"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <motion.button
                    onClick={onCallToAction}
                    className="rounded-full bg-red-500 px-8 py-2 sm:px-12 sm:py-4 text-3xl sm:text-5xl font-semibold text-white shadow-lg transition-all animate-[scale_1s_ease-in-out_infinite]"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Install Now
                  </motion.button>
                </motion.div>
              )}
              {
                //#endregion
              }
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
