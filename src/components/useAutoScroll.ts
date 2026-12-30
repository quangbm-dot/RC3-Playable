import { useEffect } from "react";

/**
 * Type M: slowly scrolls the page for the reader whenever they are not scrolling themselves.
 * - does nothing at first: the reader starts by scrolling on their own
 * - after their first own scroll it keeps running for the rest of the session: every time the reader
 *   touches, taps, drags or flicks it steps aside, and RESUME_AFTER ms after they let go it carries on
 * - pauses at the bottom of the page (and resumes if the reader scrolls back up)
 *
 * Listeners are on window in the capture phase so nothing in the page can swallow them, and a finger that
 * never reports touchend (lost by an ad container / webview) is released after STUCK_TOUCH ms anyway.
 */
const RESUME_AFTER = 400; // short gap so momentum scroll finishes first, then auto-scroll resumes right away
const STUCK_TOUCH = 1500; // a touch with no further touch/scroll activity for this long counts as released
const SPEED = 20; // px per second: slower than skimming, still keeps the text moving

export function useAutoScroll(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;

    let raf = 0;
    let lastFrame = 0;
    let carry = 0; // sub-pixel distance not yet applied (scrollBy rounds to whole pixels)
    let expectedY = window.scrollY;
    let armed = false; // becomes true after the reader's first own scroll
    let resumeAt = Infinity;
    let touching = false;
    let lastActivity = 0;
    let finished = false;

    const hold = () => {
      lastActivity = performance.now();
      if (!armed) return;
      resumeAt = Math.max(resumeAt, lastActivity + RESUME_AFTER);
      carry = 0;
    };
    const press = () => {
      touching = true;
      hold();
    };
    const release = () => {
      touching = false;
      hold();
    };

    const atBottom = () =>
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;

    const onScroll = () => {
      // A scroll we did not cause (finger, momentum, wheel, scrollbar) means the reader is scrolling.
      if (Math.abs(window.scrollY - expectedY) > 2) {
        if (!armed) {
          armed = true;
          resumeAt = 0;
        }
        finished = false; // reader scrolled back up from the end: keep going again
        hold();
      }
      expectedY = window.scrollY;
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = lastFrame ? Math.min(now - lastFrame, 100) : 0;
      lastFrame = now;
      if (touching && now - lastActivity > STUCK_TOUCH) touching = false; // lost touchend
      if (!armed || finished || touching || now < resumeAt) return;
      if (atBottom()) {
        finished = true;
        return;
      }
      carry += (SPEED * dt) / 1000;
      const step = Math.floor(carry);
      if (step >= 1) {
        carry -= step;
        expectedY = window.scrollY + step;
        window.scrollBy(0, step);
      }
    };

    const opts: AddEventListenerOptions = { passive: true, capture: true };
    const pressEvents = ["touchstart", "pointerdown", "mousedown"];
    const releaseEvents = ["touchend", "touchcancel", "pointerup", "pointercancel", "mouseup", "click"];
    const holdEvents = ["touchmove", "wheel", "keydown"];
    pressEvents.forEach((e) => window.addEventListener(e, press, opts));
    releaseEvents.forEach((e) => window.addEventListener(e, release, opts));
    holdEvents.forEach((e) => window.addEventListener(e, hold, opts));
    window.addEventListener("scroll", onScroll, opts);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      pressEvents.forEach((e) => window.removeEventListener(e, press, opts));
      releaseEvents.forEach((e) => window.removeEventListener(e, release, opts));
      holdEvents.forEach((e) => window.removeEventListener(e, hold, opts));
      window.removeEventListener("scroll", onScroll, opts);
    };
  }, [enabled]);
}
