import { useEffect } from "react";

/**
 * Type M: slowly scrolls the page for the reader while they are not scrolling themselves.
 * - starts after START_DELAY ms with no input, at SPEED px/s
 * - any touch / wheel / click / key, or a scroll we did not make, pauses it
 * - resumes after IDLE_RESUME ms without input
 * - stops for good at the bottom of the page
 */
const START_DELAY = 2500;
const IDLE_RESUME = 3000;
const SPEED = 28; // px per second, about a comfortable reading pace on a phone

export function useAutoScroll(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;

    let raf = 0;
    let lastFrame = 0;
    let carry = 0; // sub-pixel distance not yet applied (scrollBy rounds to whole pixels)
    let expectedY = window.scrollY;
    let resumeAt = performance.now() + START_DELAY;
    let finished = false;

    const pause = () => {
      resumeAt = performance.now() + IDLE_RESUME;
      carry = 0;
    };

    const atBottom = () =>
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;

    const onScroll = () => {
      // A scroll we did not cause (finger, momentum, scrollbar) counts as the reader taking over.
      if (Math.abs(window.scrollY - expectedY) > 2) pause();
      expectedY = window.scrollY;
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = lastFrame ? Math.min(now - lastFrame, 100) : 0;
      lastFrame = now;
      if (finished || now < resumeAt) return;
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

    const inputEvents = ["touchstart", "touchmove", "wheel", "pointerdown", "keydown"] as const;
    inputEvents.forEach((e) => window.addEventListener(e, pause, { passive: true }));
    window.addEventListener("scroll", onScroll, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      inputEvents.forEach((e) => window.removeEventListener(e, pause));
      window.removeEventListener("scroll", onScroll);
    };
  }, [enabled]);
}
