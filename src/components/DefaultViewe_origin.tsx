import type { AppData, Story } from "../types";
import {
  motion,
  useTransform,
  useScroll,
  useSpring,
  useMotionValueEvent,
} from "framer-motion";
import "../styles/animations.css";
import { CONFIGS } from "../data/configs";
import { useState } from "react";
import clsx from "clsx";
import styles from "./DefaultView.module.scss";

interface DefaultViewProps {
  data: AppData;
  story: Story;
  onBack: () => void;
  onCallToAction: () => void;
}

export function DefaultView({
  data,
  story,
  onBack,
  onCallToAction,
}: DefaultViewProps) {
  const [headerImage, setHeaderImage] = useState(story.image);
  const [storyTitleImage, setStoryTitleImage] = useState("visible");
  // const [wrapperClass, setWrapperClass] = useState("");
  const { scrollY } = useScroll();

  console.log("alo");
  

  useMotionValueEvent(scrollY, "change", (latest) => {
    if (latest >= 400) {
      setHeaderImage(story.titleImage);
      setStoryTitleImage("hidden");
    } else {
      setHeaderImage(story.image);
      setStoryTitleImage("visible");
    }
  });

  // height: 50vh -> 10vh khi scroll từ 0 -> 400px
  const rawHeight = useTransform(scrollY, [0, 400], ["50vh", "10vh"]);
  const smoothHeight = useSpring(rawHeight, { damping: 20, stiffness: 100 });
  const scale = useSpring(useTransform(scrollY, [0, 200], [1, 1]), {
    damping: 20,
    stiffness: 100,
  });

  const titleOpacity = useTransform(scrollY, [0, 100], [1, 0]);
  const titleY = useTransform(scrollY, [0, 100], [0, -20]);

  //#region SetV10Layout
  if (CONFIGS.Layout.V10_Layout.isUse) {
  }
  CONFIGS.Layout.halfCoverBook.isUse = true;

  const progress = useTransform(scrollY, [0, 400], [0, 1]);

  // scale từ 0.45 -> 0
  const ribbonScale = useSpring(useTransform(progress, [0, 1], [0.3, 0]), {
    damping: 20,
    stiffness: 100,
  });

  // offset cũng có thể chạy song song nếu muốn
  const ribbonX = useSpring(useTransform(progress, [0, 1], [-3, -12])); // ví dụ
  const ribbonY = useSpring(useTransform(progress, [0, 1], [-3, -6]));

  // const storyTitleScale = useSpring(
  //   useTransform(scrollY, [0, 400], [1, 0]),
  //   { damping: 20, stiffness: 100 }
  // );

  return (
    <motion.div
      className={`min-h-screen w-screen
        ${CONFIGS.Layout.V10_Layout.isUse ? "bg-black" : "dark:bg-gray-900"}
        ${CONFIGS.Layout.fullCorverBook.isUse ? "pt-[30vh]" : "pt-[50vh]"}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
    >
      {
        //#region Nav
      }
      {/* App Info Header */}
      {CONFIGS.Layout.Options.isHasNav && (
        <motion.div
          className={"bg-white dark:bg-gray-900 sticky top-0 z-20 shadow-sm"}
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <div className="flex items-center justify-between top-0 left-0 right-0 p-2">
            <div className="flex items-center gap-4">
              {/* Back Button */}
              <motion.button
                onClick={onBack}
                className="rounded-full bg-black/50 text-white text-xl py-2 px-6 flex items-center gap-2"
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.1 }}
                whileHover={{
                  scale: 1.05,
                  backgroundColor: "rgba(0,0,0,0.7)",
                }}
                whileTap={{ scale: 0.95 }}
              >
                ←
              </motion.button>
              <motion.img
                src={data.appIcon}
                alt={data.appName}
                className="h-12 w-12 rounded-xl"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2 }}
              />
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                  {data.appName}
                </h1>
                <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
                  {data.appSubtitle}
                </p>
              </div>
            </div>

            {
              //#region Dark Mode Toggle
            }
            {/* Dark Mode Toggle */}
            {/* <motion.button
              onClick={onDarkModeToggle}
              className="rounded-full bg-gray-200 dark:bg-gray-700 p-2 text-gray-600 dark:text-gray-300 mr-5"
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
          </div>
          {
            //#endregion
          }
          <div className="fixed h-[20vh] top-[60px] sm:top-[70px] left-0 right-0 z-9 inset-0 bg-gradient-to-t from-transparent to-white dark:to-gray-900" />
        </motion.div>
      )}

      {CONFIGS.Layout.Options.isUseBgGradient ? (
        <div className="fixed h-[20vh] bottom-0 left-0 right-0 z-9 inset-x-0 bg-gradient-to-t from-white dark:from-gray-900 to-transparent" />
      ) : (
        <div className="fixed h-[20vh] bottom-0 left-0 right-0 z-9 inset-x-0" />
      )}
      {
        //#endregion
      }

      {
        //#region Story Banner
      }
      {/* Fixed background nếu fullCoverBook */}
      {CONFIGS.Layout.Options.isUseBannerMode && (
        <div
          className={clsx(styles.bannerMode)}
          style={{ backgroundImage: `url(${story.titleImage})` }}
        >
          <div className={clsx(styles.overlay)}></div>
        </div>
      )}

      {CONFIGS.Layout.fullCorverBook.isUse && (
        <motion.div
          className={clsx(styles.fullCoverBook)}
          style={{
            backgroundImage: `url(${story.image})`,
          }}
        >
          {/* Overlay màu đen mờ */}
          <div className={clsx(styles.overlay)} />
        </motion.div>
      )}

      {/* Story Header Image */}
      {CONFIGS.Layout.halfCoverBook.isUse && (
        <motion.div
          className="fixed top-0 left-0 right-0 z-10 overflow-hidden"
          style={{ height: smoothHeight }}
        >
          <motion.img
            src={headerImage}
            alt={story.name}
            className="h-full w-full object-cover"
            style={{ scale }}
          />

          {
            //#region Story Title
          }
          {CONFIGS.Layout.V10_Layout.isUse && (
            <div className={clsx(styles.storyTitle_Wrap, storyTitleImage)}>
              <motion.img
                src={story.storyTitle}
                alt=""
                className={clsx(styles.storyTitle)}
              />
            </div>
          )}

          {
            //#region Ribbon
          }
          {CONFIGS.Layout.V10_Layout.isUse && (
            <div className={clsx(styles.ribbon_wrap)}>
              <motion.img
                src={story.ribbon}
                alt=""
                className={clsx(styles.ribbon)}
                style={{
                  scale: ribbonScale, // mượt theo scroll
                  x: ribbonX,
                  y: ribbonY, // nếu có
                }}
              />
            </div>
          )}

          <div
            className={`absolute inset-0 bg-gradient-to-t 
            ${
              CONFIGS.Layout.V10_Layout.isUse
                ? "from-black/100 via-black/10 to-black/30"
                : "from-black/80 via-black/20 to-black/30"
            }`}
          />

          <motion.h1
            className="absolute bottom-0 left-0 right-0 text-3xl sm:text-5xl font-semibold text-center my-3 px-4 text-white"
            style={{ opacity: titleOpacity, y: titleY }}
          >
            {story.name}
          </motion.h1>
        </motion.div>
      )}
      {
        //#endregion
      }

      {
        //#region Chapter Content
      }
      {/* Chapter Content */}
      <motion.div
        className={`mx-auto max-w-3xl px-6 pb-40 z-10 pt-10 ${
          CONFIGS.Layout.fullCorverBook.isUse ? "relative text-white" : ""
        }`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.2 }}
      >
        {/* {console.log(story.blurb)} */}
        {CONFIGS.Layout.V10_Layout.isUse && (
          <div
            className={`space-y-4 text-lg sm:text-xl leading-normal text-[#FDDD8E] text-justify mb-6`}
          >
            {story.blurb.split("\n").map((paragraph, index) => (
              <motion.p
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.3 + index * 0.05 }}
              >
                {paragraph}
              </motion.p>
            ))}
          </div>
        )}

        {/* {CONFIGS.Story.isShowChapterText && (
          <motion.h2
            className={`mb-6 text-3xl font-bold ${CONFIGS.Layout.fullCorverBook.isUse
              ? "text-white"
              : "text-gray-900"
              } dark:text-white ${CONFIGS.Story.isChapterHasUnderLine ? "underline" : ""
              }`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
          >
            CHAPTER I
          
          </motion.h2>
        )} */}
        <div
          className={`space-y-4 text-lg sm:text-xl leading-normal ${
            CONFIGS.Layout.fullCorverBook.isUse ? "text-white" : "text-gray-800"
          } dark:text-gray-200 text-justify`}
        >
          
          {/* {story.chapters.map((chapter, chapterIndex) => (
            <div key={chapterIndex}>
              <motion.h2
                className={`mb-6 text-3xl font-bold ${
                  CONFIGS.Layout.fullCorverBook.isUse
                    ? "text-white"
                    : "text-gray-900"
                } dark:text-white ${
                  CONFIGS.Story.isChapterHasUnderLine ? "underline" : ""
                }`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.3 }}
              >
                {chapter.title}
              </motion.h2>

              {chapter.content.split("\n").map((paragraph, index) => (
                <motion.p
                  key={index}
                  className="mb-4"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.3 + index * 0.05 }}
                >
                  {paragraph}
                </motion.p>
              ))}
            </div>
          ))} */}

          {/* {story.chapter1.split("\n").map((paragraph, index) => (
            <motion.p
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.3 + index * 0.05 }}
            >
              {paragraph}
            </motion.p>
          ))} */}
        </div>
      </motion.div>

      {
        //#endregion
      }

      {
        //#region CTA Button
      }
      {/* CTA Button */}
      <motion.div
        className={clsx(
          styles.CTA_Button,
          "fixed bottom-0 left-0 right-0 z-10 text-center bg-gradient-to-t from-black/100 via-black/80 to-black/10"
        )}
        style={
          CONFIGS.Layout.Options.isUseBannerMode
            ? { backgroundColor: "rgba(0,0,0,1)" }
            : undefined
        }
        // initial={{ y: -50, opacity: 0 }}
        // animate={{ y: 50, opacity: 1 }}
        // transition={{ duration: 0.1, delay: 0.2 }}
      >
        <motion.div
          onClick={onCallToAction}
          className={clsx(
            styles.CTA_btns_inner,
            " px-8 sm:px-12 py-2 sm:py-4 text-xl sm:text-4xl font-semibold text-black bg-yellow-300 rounded-xl mx-6"
          )}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          CONTINUE READING
        </motion.div>
      </motion.div>
      {
        //#endregion
      }
    </motion.div>
  );
}
