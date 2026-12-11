import type { CSSProperties } from "react";
import baseYellow from "../assets/seasonal/xmas-cta-base-yellow.png";
import baseRed from "../assets/seasonal/xmas-cta-base-red.png";
import treeImg from "../assets/seasonal/xmas-tree.png";
import giftImg from "../assets/seasonal/xmas-gift.png";
import styles from "./ChristmasCtaButton.module.scss";

interface ChristmasCtaButtonProps {
  /** yellow = Type A "CONTINUE READING", red = Type O "Continue". */
  variant: "yellow" | "red";
}

const BASES = { yellow: baseYellow, red: baseRed };
const LABELS = { yellow: "Continue reading", red: "Continue" };

/**
 * Layered Christmas CTA (assets made by automation/make-xmas-cta.py):
 * button + snow cap + label as the base, with the pine tree and the gift box as their own layers
 * so they move: the tree sways, the gift hops and wiggles, the button beats, a light sweeps across
 * it, it glows, sparkles twinkle and a few snowflakes drift over it.
 * Render it INSIDE the clickable CTA element; it only draws, the parent handles the tap.
 */
export function ChristmasCtaButton({ variant }: ChristmasCtaButtonProps) {
  const base = BASES[variant];
  // The shine is clipped to the button's own shape (the base image alpha).
  const mask = { WebkitMaskImage: `url(${base})`, maskImage: `url(${base})` } as CSSProperties;

  return (
    <span className={styles.wrap} role="img" aria-label={LABELS[variant]}>
      <span className={styles.pulse}>
        <img className={styles.base} src={base} alt="" draggable={false} />
        <span className={styles.shine} style={mask} aria-hidden="true" />
      </span>
      <img className={styles.tree} src={treeImg} alt="" draggable={false} />
      <img className={styles.gift} src={giftImg} alt="" draggable={false} />
      <span className={`${styles.sparkle} ${styles.star}`} aria-hidden="true" />
      <span className={`${styles.sparkle} ${styles.snowA}`} aria-hidden="true" />
      <span className={`${styles.sparkle} ${styles.snowB}`} aria-hidden="true" />
      <span className={`${styles.sparkle} ${styles.bow}`} aria-hidden="true" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`${styles.flake} ${styles[`f${i}`]}`} aria-hidden="true" />
      ))}
    </span>
  );
}
