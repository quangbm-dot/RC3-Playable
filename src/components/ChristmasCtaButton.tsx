import type { CSSProperties } from "react";
import yellowImg from "../assets/seasonal/xmas-cta-yellow.png";
import redImg from "../assets/seasonal/xmas-cta-red.png";
import styles from "./ChristmasCtaButton.module.scss";

interface ChristmasCtaButtonProps {
  /** yellow = Type A "CONTINUE READING", red = Type O "Continue". */
  variant: "yellow" | "red";
}

const IMAGES = { yellow: yellowImg, red: redImg };
const LABELS = { yellow: "Continue reading", red: "Continue" };

/**
 * Christmas CTA artwork (snow cap, pine tree, gift box drawn in the image) with motion to make it
 * stand out: heartbeat pulse, a light sweep across the button, a golden glow and twinkling sparkles
 * on the tree star, the snow and the gift bow.
 * Render it INSIDE the clickable CTA element; it only draws, the parent handles the tap.
 */
export function ChristmasCtaButton({ variant }: ChristmasCtaButtonProps) {
  const src = IMAGES[variant];
  // The shine is clipped to the button's own shape (the image alpha).
  const mask = { WebkitMaskImage: `url(${src})`, maskImage: `url(${src})` } as CSSProperties;

  return (
    <span className={styles.wrap} role="img" aria-label={LABELS[variant]}>
      <img className={styles.art} src={src} alt="" draggable={false} />
      <span className={styles.shine} style={mask} aria-hidden="true" />
      <span className={`${styles.sparkle} ${styles.star}`} aria-hidden="true" />
      <span className={`${styles.sparkle} ${styles.snowA}`} aria-hidden="true" />
      <span className={`${styles.sparkle} ${styles.snowB}`} aria-hidden="true" />
      <span className={`${styles.sparkle} ${styles.bow}`} aria-hidden="true" />
    </span>
  );
}
