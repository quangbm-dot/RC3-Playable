import { useEffect } from "react";

/**
 * Type M: slowly scrolls the page for the reader whenever they are not scrolling themselves.
 * - does nothing at first: the reader starts by scrolling on their own
 * - once they have scrolled the first time, it takes over at SPEED px/s whenever they stop
 * - while the reader is touching or scrolling (wheel, drag, momentum), it stays out of the way
 * - as soon as their own scrolling stops (RESUME_AFTER ms without input or foreign scroll), it carries on
 * - stops for good at the bottom of the page
 */
const RESUME_AFTER = 400; // short gap so momentum scroll finishes first, then auto-scroll resumes right away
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
    let finished = false;

    const hold = () => {
      if (!armed) return;
      resumeAt = Math.max(resumeAt, performance.now() + RESUME_AFTER);
      carry = 0;
    };
    const onTouchStart = () => {
      touching = true;
      hold();
    };
    const onTouchEnd = () => {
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
        hold();
      }
      expectedY = window.scrollY;
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = lastFrame ? Math.min(now - lastFrame, 100) : 0;
      lastFrame = now;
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

    const holdEvents = ["touchmove", "wheel", "pointerdown", "keydown"] as const;
    holdEvents.forEach((e) => window.addEventListener(e, hold, { passive: true }));
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      holdEvents.forEach((e) => window.removeEventListener(e, hold));
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("scroll", onScroll);
    };
  }, [enabled]);
}
