import { useState, useContext } from "react";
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
  darkMode: boolean;
  onDarkModeToggle: () => void;
}

export function StorySelection({
  data,
  onCallToAction,
  darkMode,
  onDarkModeToggle,
}: StorySelectionProps) {
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const { webResponsiveStyle } = useContext(context);

  CONFIGS.Dev.isDebug && console.log(webResponsiveStyle);

  const handleStoryClick = (story: Story) => {
    setSelectedStory(story);
  };

  const handleBack = () => {
    setSelectedStory(null);
  };

  return (
    <div className={clsx("relative h-full")}>
      <AnimatePresence mode="popLayout">
        {selectedStory ? (
          <StoryView
            key="story-view"
            data={data}
            story={selectedStory}
            onBack={handleBack}
            onCallToAction={onCallToAction}
            darkMode={darkMode}
            onDarkModeToggle={onDarkModeToggle}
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
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
