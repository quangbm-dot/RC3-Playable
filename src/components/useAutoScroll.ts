import { useEffect, type RefObject } from "react";

/**
 * Type M: slowly scrolls the page for the reader whenever they are not scrolling themselves.
 * - does nothing at first: the reader starts by scrolling on their own
 * - after their first own scroll it keeps running: every time the reader touches, taps, drags or flicks
 *   it steps aside, and once their touch and any momentum scroll have settled it carries on
 * - pauses at the bottom of the page (and resumes if the reader scrolls back up)
 *
 * Why it is built this way (iPhone / WebKit):
 * - WebKit only scrolls to whole CSS pixels (bugs.webkit.org 242189, 133436), so the page itself only ever
 *   moves in whole 1px steps. The fraction in between is drawn by nudging the text block (`contentRef`,
 *   which must not contain position:fixed elements) with translate3d, so the text glides at any speed.
 * - WebKit on iOS can report a stale scroll position inside requestAnimationFrame (bugs.webkit.org 238616,
 *   236312). So while driving we never read window.scrollY: we keep our own position, and we only read it
 *   once when we take over (the page is at rest then). The reader taking over is detected from touch /
 *   wheel / key events, not from comparing scroll positions.
 */
const SPEED = 20; // px per second
const SETTLE = 400; // ms with no touch and no scroll event before we take over again (lets momentum finish)
const STUCK_TOUCH = 1500; // a touch with no further activity for this long counts as released (lost touchend)

export function useAutoScroll(enabled: boolean, contentRef?: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!enabled) return;

    let raf = 0;
    let lastFrame = 0;
    let armed = false; // true after the reader's first own scroll
    let touching = false;
    let lastActivity = 0; // last touch / wheel / key / foreign scroll event
    let driving = false; // true while we are moving the page
    let finished = false;
    let pos = 0; // our exact position (fractional), only meaningful while driving
    let committed = 0; // whole-pixel scroll offset we last asked the page for
    const startY = window.scrollY;

    const nudge = (px: number) => {
      const el = contentRef?.current;
      if (el) el.style.transform = px > 0.001 ? `translate3d(0, ${-px}px, 0)` : "";
    };

    const stopDriving = () => {
      if (!driving) return;
      driving = false;
      nudge(0); // drop the sub-pixel part: at most a 1px shift, while the reader is touching anyway
    };

    const activity = () => {
      lastActivity = performance.now();
      stopDriving();
    };
    const press = () => {
      touching = true;
      activity();
    };
    const release = () => {
      touching = false;
      activity();
    };

    const onScroll = () => {
      // Our own scrollTo calls also fire scroll events: ignore them while we are driving.
      if (driving) return;
      // Not driving: any scroll is the reader (drag, flick momentum, wheel, scrollbar).
      if (!armed) {
        if (Math.abs(window.scrollY - startY) <= 2) return; // load-time scroll events don't count
        armed = true;
      }
      finished = false; // e.g. scrolled back up from the end
      lastActivity = performance.now();
    };

    const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = lastFrame ? Math.min(now - lastFrame, 100) : 0;
      lastFrame = now;
      if (touching && now - lastActivity > STUCK_TOUCH) touching = false; // lost touchend
      if (!armed || finished || touching || now - lastActivity < SETTLE) return;

      if (!driving) {
        committed = Math.round(window.scrollY); // the page is at rest: this read is safe
        pos = committed;
        driving = true;
      }

      const max = maxScroll();
      pos = Math.min(pos + (SPEED * dt) / 1000, max);
      const whole = Math.floor(pos);
      if (whole !== committed) {
        committed = whole;
        window.scrollTo({ top: whole, behavior: "instant" as ScrollBehavior });
      }
      nudge(pos - whole);
      if (pos >= max - 0.5) {
        finished = true;
        stopDriving();
      }
    };

    const opts: AddEventListenerOptions = { passive: true, capture: true };
    const pressEvents = ["touchstart", "pointerdown", "mousedown"];
    const releaseEvents = ["touchend", "touchcancel", "pointerup", "pointercancel", "mouseup", "click"];
    const activityEvents = ["touchmove", "wheel", "keydown"];
    pressEvents.forEach((e) => window.addEventListener(e, press, opts));
    releaseEvents.forEach((e) => window.addEventListener(e, release, opts));
    activityEvents.forEach((e) => window.addEventListener(e, activity, opts));
    window.addEventListener("scroll", onScroll, opts);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      nudge(0);
      pressEvents.forEach((e) => window.removeEventListener(e, press, opts));
      releaseEvents.forEach((e) => window.removeEventListener(e, release, opts));
      activityEvents.forEach((e) => window.removeEventListener(e, activity, opts));
      window.removeEventListener("scroll", onScroll, opts);
    };
  }, [enabled, contentRef]);
}
