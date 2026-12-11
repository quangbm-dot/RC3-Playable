import styles from "./ChristmasCtaDecor.module.scss";

interface ChristmasCtaDecorProps {
  /** Where the gift box sits. Type O keeps the right side free for its ring + tapping hand. */
  giftSide: "left" | "right";
  /** Horizontal inset of the snow cap, so it sits on the flat top of a pill-shaped button. */
  capInset?: number;
}

/** Scalloped snow-cap path with a few drips, drawn in a 200 x 16 box (stretched to the button width). */
const SNOW_CAP = (() => {
  let d = "M0 6";
  for (let x = 0; x < 200; x += 10) d += ` Q${x + 5} 0 ${x + 10} 6`;
  d += " L200 9";
  // drips hanging down
  const drips = [18, 57, 104, 151, 183];
  for (const at of [...drips].reverse()) {
    d += ` L${at + 4} 9 Q${at + 4} 15 ${at} 15 Q${at - 4} 15 ${at - 4} 9`;
  }
  d += ` L0 9 Z`;
  return d;
})();

function Tree({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 40 52" aria-hidden="true">
      <rect x="17" y="42" width="6" height="8" rx="1" fill="#7a4a24" />
      <path d="M20 4 L34 24 H27 L37 38 H24 L36 44 H4 L16 38 H3 L13 24 H6 Z" fill="#1f7a3a" />
      <path d="M20 4 L27 14 Q20 17 13 14 Z" fill="#2e9e4f" />
      {/* snow on the branches */}
      <path d="M13 24 Q20 27 27 24 L25 22 Q20 24 15 22 Z" fill="#ffffff" opacity="0.9" />
      <path d="M16 38 Q20 40 24 38 L23 36 Q20 37.5 17 36 Z" fill="#ffffff" opacity="0.9" />
      {/* baubles */}
      <circle cx="15" cy="30" r="2.2" fill="#e12121" />
      <circle cx="25" cy="32" r="2.2" fill="#ffd23f" />
      <circle cx="20" cy="19" r="1.9" fill="#ffd23f" />
      <circle cx="11" cy="41" r="2" fill="#ffd23f" />
      <circle cx="29" cy="41" r="2" fill="#e12121" />
      {/* star */}
      <path
        className={styles.star}
        d="M20 0 L21.6 3.4 L25.3 3.8 L22.5 6.3 L23.3 10 L20 8.1 L16.7 10 L17.5 6.3 L14.7 3.8 L18.4 3.4 Z"
        fill="#ffd23f"
      />
    </svg>
  );
}

function Gift({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true">
      <rect x="5" y="16" width="30" height="22" rx="2" fill="#d62828" />
      <rect x="3" y="11" width="34" height="8" rx="2" fill="#b51f1f" />
      <rect x="17" y="11" width="6" height="27" fill="#ffd23f" />
      {/* bow */}
      <path d="M20 11 C14 2 6 6 11 10 C13 11.5 17 11 20 11 Z" fill="#ffd23f" />
      <path d="M20 11 C26 2 34 6 29 10 C27 11.5 23 11 20 11 Z" fill="#ffd23f" />
      <circle cx="20" cy="11" r="2.4" fill="#f0b400" />
      {/* snow on the lid */}
      <path d="M3 13 Q3 9 7 10 Q12 8 16 10 L16 12 Q10 13 3 13 Z" fill="#ffffff" opacity="0.95" />
    </svg>
  );
}

function Sparkle({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" aria-hidden="true">
      <path d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z" fill="#ffffff" />
    </svg>
  );
}

/**
 * Christmas decorations for a CTA button: snow cap on the top edge, a pine tree and a gift box
 * hanging over the edges, twinkling sparkles and a soft golden glow.
 * Render it INSIDE the button (the button must be position: relative). Decorations are children
 * of the button, so tapping the tree or the gift still triggers the CTA.
 */
export function ChristmasCtaDecor({ giftSide, capInset = 8 }: ChristmasCtaDecorProps) {
  return (
    <>
      <span className={styles.glow} aria-hidden="true" />
      <svg
        className={styles.cap}
        style={{ left: capInset, width: `calc(100% - ${capInset * 2}px)` }}
        viewBox="0 0 200 16"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d={SNOW_CAP} fill="#ffffff" />
      </svg>
      <Tree className={styles.tree} />
      <Gift className={giftSide === "right" ? styles.giftRight : styles.giftLeft} />
      <Sparkle className={`${styles.sparkle} ${styles.s1}`} />
      <Sparkle className={`${styles.sparkle} ${styles.s2}`} />
      <Sparkle className={`${styles.sparkle} ${styles.s3}`} />
    </>
  );
}
