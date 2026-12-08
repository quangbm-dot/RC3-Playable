import { useEffect, useState } from "react";
import clsx from "clsx";
import { trackEvent } from "../data/trackEvent";
import icon from "../assets/interactive/optimized/endcard-icon.png";
import styles from "./EndCard.module.scss";

interface EndCardProps {
  /** Becomes true when the experience is over (reader answered the last interactive). */
  show: boolean;
  /** Called on any tap: copy code + open the store. */
  onCta: () => void;
  /** Optional pause before the card covers the page. Default 0 = immediately. */
  delayMs?: number;
  /** Big headline (2-3 short lines read best). Use a backslash-n for a forced line break, so PC and phone wrap the same. */
  headline?: string;
  /** Smaller line under the headline. */
  subline?: string;
  /** Button label (same yellow button style as the page's CONTINUE READING button). */
  buttonLabel?: string;
  /** "yellow" (types A-D) or "pink" (type L, like its pink Keep Reading pill). */
  buttonStyle?: "yellow" | "pink";
}

/**
 * Full-screen end card (layout: interactive/ref.png): faded story on top, app logo, headline,
 * sub line and the yellow button. Texts use the playable's own fonts (PaytoneOne for headline and
 * button like the CTA, the app body font for the sub line). It appears right away and freezes the page.
 */
export function EndCard({
  show,
  onCta,
  delayMs = 0,
  headline = "His heartbeat is\nalready in your wrist.",
  subline = "A year of silence. One ultimatum.\nRead what Cole does next.",
  buttonLabel = "KEEP READING!",
  buttonStyle = "yellow",
}: EndCardProps) {
  const [ready, setReady] = useState(delayMs <= 0);
  const visible = show && ready;

  useEffect(() => {
    if (!show || delayMs <= 0) return;
    const id = window.setTimeout(() => setReady(true), delayMs);
    return () => window.clearTimeout(id);
  }, [show, delayMs]);

  // Freeze the page while the card is up: no wheel / touch / keyboard scrolling underneath.
  // (Not via overflow:hidden on html/body - that makes the page behind jump back to the top.)
  useEffect(() => {
    if (!visible) return;
    trackEvent("endcard_shown");

    const block = (e: Event) => e.preventDefault();
    const blockKeys = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(e.key)) e.preventDefault();
    };
    window.addEventListener("wheel", block, { passive: false });
    window.addEventListener("touchmove", block, { passive: false });
    window.addEventListener("keydown", blockKeys);
    return () => {
      window.removeEventListener("wheel", block);
      window.removeEventListener("touchmove", block);
      window.removeEventListener("keydown", blockKeys);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div className={styles.overlay} onClick={onCta} role="dialog" aria-label={buttonLabel}>
      <div className={styles.column}>
        <img className={styles.icon} src={icon} alt="RedChapters" draggable={false} />
        <h2 className={styles.headline}>{headline}</h2>
        <p className={styles.subline}>{subline}</p>
        {/* the overlay handles the tap (a click here bubbles up), so no second handler on the button */}
        <button type="button" className={clsx(styles.button, buttonStyle === "pink" && styles.buttonPink)}>
          {buttonLabel}
        </button>
      </div>
    </div>
  );
}
