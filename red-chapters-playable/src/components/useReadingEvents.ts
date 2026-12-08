import { useEffect, useRef } from "react";
import { CONFIGS } from "../data/configs";
import { setEventBase, trackEvent } from "../data/trackEvent";

interface Options {
  /** slug of the story (from storyDataInApp) */
  story: string;
  /** chapter section elements, in story order */
  chapterRefs: React.MutableRefObject<(HTMLElement | null)[]>;
  /** number of chapters of this build (3 = Hook, 5 = full) */
  totalChapters: number;
}

let readySent = false;
const PCT_MARKS = [10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90, 100]; // read_progress marks (25 / 50 / 75 / 100 also feed AppLovin)
const TIME_MARKS_S = [10, 30, 60];
const IDLE_MS = 5000;
const MAX_IDLE_EVENTS = 5;
const SKIP_SCREENS = 2; // scrolling more than 2 screens ...
const SKIP_WINDOW_MS = 1000; // ... within 1 second counts as skipping

/**
 * Reading events for a story of 3 or 5 chapters. "Read %" = how far the reader has scrolled through the
 * story: 0 % = top of chapter 1, 100 % = the end of the last chapter (the empty padding and the CTA below
 * are not counted). Events: playable_ready, first_touch, chapter_view, read_progress, skip_scroll,
 * time_10s/30s/60s, idle_5s, exit. (cta_click is fired by the CTA handler in useStoryTracker.)
 */
export function useReadingEvents({ story, chapterRefs, totalChapters }: Options) {
  const stateRef = useRef({ maxPct: 0, maxChapter: 0, curPct: 0, curChapter: 1 });

  useEffect(() => {
    const st = stateRef.current;
    const seenChapters = new Set<number>();
    const firedPct = new Set<number>();
    const cleanups: Array<() => void> = [];

    setEventBase({
      story,
      type: CONFIGS.Layout.playableType,
      chapters: totalChapters,
      format: totalChapters <= 3 ? "hook3" : "full5",
    });
    if (!readySent) {
      readySent = true; // React StrictMode (dev) runs effects twice: send once
      trackEvent("playable_ready");
    }

    // ---- where is the reader, in % of the story and in chapters
    const bounds = () => {
      const els = chapterRefs.current.filter((e): e is HTMLElement => !!e && e.offsetHeight > 0);
      if (!els.length) return null;
      const first = els[0].getBoundingClientRect();
      const last = els[els.length - 1].getBoundingClientRect();
      const startY = first.top + window.scrollY;
      const endY = last.bottom + window.scrollY;
      return { startY, endY, els };
    };
    const measure = () => {
      const b = bounds();
      if (!b || b.endY <= b.startY) return;
      const bottom = window.scrollY + window.innerHeight;
      st.curPct = Math.max(0, Math.min(100, Math.round(((bottom - b.startY) / (b.endY - b.startY)) * 100)));
      // chapter at the middle of the screen
      const mid = window.scrollY + window.innerHeight / 2;
      let ch = 1;
      b.els.forEach((el, i) => {
        if (el.getBoundingClientRect().top + window.scrollY <= mid) ch = i + 1;
      });
      st.curChapter = ch;
      st.maxPct = Math.max(st.maxPct, st.curPct);
      st.maxChapter = Math.max(st.maxChapter, ch);
    };
    const snap = (): { read_pct: number; chapter: number } => ({ read_pct: st.curPct, chapter: st.curChapter });

    // ---- first touch + idle
    let touched = false;
    let idleTimer: number | undefined;
    let idleCount = 0;
    const armIdle = () => {
      window.clearTimeout(idleTimer);
      if (idleCount >= MAX_IDLE_EVENTS) return;
      idleTimer = window.setTimeout(() => {
        idleCount += 1;
        measure();
        trackEvent("idle_5s", { ...snap(), idle_no: idleCount });
      }, IDLE_MS);
    };
    const onActivity = () => {
      if (!touched) {
        touched = true;
        trackEvent("first_touch");
      }
      armIdle();
    };
    const activityEvents = ["touchstart", "mousedown", "wheel", "keydown"] as const;
    activityEvents.forEach((e) => window.addEventListener(e, onActivity, { passive: true }));
    cleanups.push(() => activityEvents.forEach((e) => window.removeEventListener(e, onActivity)));
    cleanups.push(() => window.clearTimeout(idleTimer));

    // ---- scroll: read progress, skip detection
    let lastY = window.scrollY;
    let lastT = 0;
    let burstY = window.scrollY; // where the current burst of scrolling started
    let burstT = 0;
    let lastSkipAt = 0;
    const onScroll = () => {
      onActivity();
      const before = st.curPct;
      measure();
      for (const p of PCT_MARKS) {
        if (st.curPct >= p && !firedPct.has(p)) {
          firedPct.add(p);
          trackEvent("read_progress", { pct: p, chapter: st.curChapter });
        }
      }
      const now = Date.now();
      if (now - lastT > 300) {
        burstY = lastY; // a new burst: it started where the previous scroll stopped
        burstT = now - 1;
      }
      const dy = Math.abs(window.scrollY - burstY);
      if (dy > window.innerHeight * SKIP_SCREENS && now - burstT <= SKIP_WINDOW_MS && now - lastSkipAt > 3000) {
        lastSkipAt = now;
        trackEvent("skip_scroll", { from_pct: before, to_pct: st.curPct, chapter: st.curChapter });
      }
      lastY = window.scrollY;
      lastT = now;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    cleanups.push(() => window.removeEventListener("scroll", onScroll));

    // ---- chapter_view: each chapter the first time it is on screen
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const idx = chapterRefs.current.findIndex((r) => r === entry.target);
            if (idx === -1 || seenChapters.has(idx)) return;
            seenChapters.add(idx);
            measure();
            trackEvent("chapter_view", { chapter: idx + 1, of: totalChapters, read_pct: st.curPct });
          });
        },
        { threshold: 0.1 }
      );
      const observed: HTMLElement[] = [];
      const attach = () => {
        chapterRefs.current.forEach((el) => {
          if (el && !observed.includes(el)) {
            observed.push(el);
            io.observe(el);
          }
        });
      };
      attach();
      const retry = window.setTimeout(attach, 600); // refs are set right after the first render
      cleanups.push(() => {
        window.clearTimeout(retry);
        io.disconnect();
      });
    }

    // ---- time marks
    TIME_MARKS_S.forEach((s) => {
      const id = window.setTimeout(() => {
        measure();
        trackEvent(`time_${s}s`, snap());
      }, s * 1000);
      cleanups.push(() => window.clearTimeout(id));
    });

    // ---- exit (once): furthest point reached + time spent
    let exited = false;
    const sendExit = () => {
      if (exited) return;
      exited = true;
      measure();
      trackEvent("exit", { max_read_pct: st.maxPct, max_chapter: st.maxChapter, read_pct: st.curPct });
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") sendExit();
      else exited = false; // came back: the next hide counts again
    };
    window.addEventListener("pagehide", sendExit);
    document.addEventListener("visibilitychange", onVisibility);
    cleanups.push(() => {
      window.removeEventListener("pagehide", sendExit);
      document.removeEventListener("visibilitychange", onVisibility);
    });

    measure();
    armIdle();
    return () => cleanups.forEach((c) => c());
  }, [story, chapterRefs, totalChapters]);

  /** Where the reader is right now (for cta_click). */
  return () => ({
    read_pct: stateRef.current.curPct,
    max_read_pct: stateRef.current.maxPct,
    chapter: stateRef.current.curChapter,
  });
}
