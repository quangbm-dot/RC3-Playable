import { useMemo, type CSSProperties } from "react";
import styles from "./SnowOverlay.module.scss";

interface SnowOverlayProps {
  /** "screen": fixed over the whole viewport. "container": fills the nearest positioned parent. */
  mode: "screen" | "container";
  count?: number;
  /** Fade the snow out (the parent unmounts it afterwards). */
  fading?: boolean;
}

/** Deterministic pseudo-random so flakes do not jump around between renders. */
function rand(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

/** Decorative falling snow (CSS only, no images). Never blocks taps or scrolling. */
export function SnowOverlay({ mode, count = 40, fading = false }: SnowOverlayProps) {
  // Full screen falls slowly; the short Type O header needs a shorter trip to look the same speed.
  const [minFall, spread] = mode === "screen" ? [7, 7] : [3, 3];
  const flakes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const size = 2 + rand(i + 1) * 4; // 2-6 px
        const fall = minFall + rand(i + 301) * spread;
        return {
          left: `${rand(i + 101) * 100}%`,
          size: `${size}px`,
          opacity: 0.45 + rand(i + 201) * 0.5,
          fall: `${fall}s`,
          sway: `${2.5 + rand(i + 401) * 2.5}s`,
          delay: `-${rand(i + 501) * fall}s`, // negative: already falling on first frame
          drift: `${(rand(i + 601) - 0.5) * 40}px`,
        };
      }),
    [count, minFall, spread]
  );

  return (
    <div
      className={`${mode === "screen" ? styles.screen : styles.container} ${fading ? styles.fading : ""}`}
      aria-hidden="true"
    >
      {flakes.map((f, i) => (
        <span
          key={i}
          className={styles.flake}
          style={
            {
              left: f.left,
              width: f.size,
              height: f.size,
              opacity: f.opacity,
              animationDuration: f.fall,
              animationDelay: f.delay,
              "--sway-duration": f.sway,
              "--drift": f.drift,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
