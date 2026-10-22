import { useEffect, useState } from "react";

const DEFAULT_BOTTOM = -60; // px, the original design: the title hangs 60px below the cover box
const MARGIN = 10; // px of breathing room kept between the lettering and the cover's bottom edge
const SCALE = 0.8; // storyTitle_Wrap is drawn at scale(0.8)

/**
 * The cover box clips (overflow:hidden) everything below it, so a title image with little transparent
 * padding at its bottom (e.g. "Love Me" of "My Fiance Was Paid to Love Me") got cut off on phones.
 * This measures the title image's real bottom padding and lifts the title just enough for the lettering
 * to stay fully inside; titles that already fit keep the original -60px position.
 *
 * Returns the CSS `bottom` (px) for the `.storyTitle_Wrap` element.
 */
export function useTitleBottom(src: string | undefined): number {
  const [bottom, setBottom] = useState(DEFAULT_BOTTOM);

  useEffect(() => {
    if (!src) return;
    let cancelled = false;
    const img = new Image();

    img.onload = () => {
      if (cancelled || !img.naturalWidth) return;
      try {
        const w = Math.min(img.naturalWidth, 256);
        const h = Math.max(1, Math.round((img.naturalHeight * w) / img.naturalWidth));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, w, h);
        const data = ctx.getImageData(0, 0, w, h).data;

        // No transparency at all (opaque image on its own background): nothing to measure, keep the design position.
        let hasAlpha = false;
        for (let i = 3; i < data.length && !hasAlpha; i += 4) if (data[i] < 250) hasAlpha = true;
        if (!hasAlpha) return;

        let lastRow = -1;
        for (let y = h - 1; y >= 0 && lastRow === -1; y--) {
          for (let x = 0; x < w; x++) {
            if (data[(y * w + x) * 4 + 3] > 24) {
              lastRow = y;
              break;
            }
          }
        }
        if (lastRow === -1) return;
        const padRatio = (h - 1 - lastRow) / h; // transparent share of the image height at the bottom

        const update = () => {
          // the wrap spans the viewport; the image is drawn at most at its natural width
          const renderedW = Math.min(img.naturalWidth, window.innerWidth);
          const renderedH = (renderedW * img.naturalHeight) / img.naturalWidth;
          const padPx = padRatio * renderedH;
          // lettering bottom sits (0.1H + 0.8*pad + bottom) px above the cover's bottom edge (scale about the centre)
          const lifted = MARGIN - ((1 - SCALE) / 2) * renderedH - SCALE * padPx;
          setBottom(Math.round(Math.max(DEFAULT_BOTTOM, lifted)));
        };
        update();
        window.addEventListener("resize", update);
        cleanup = () => window.removeEventListener("resize", update);
      } catch {
        /* canvas unavailable: keep the default position */
      }
    };
    let cleanup = () => {};
    img.src = src;

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [src]);

  return bottom;
}
