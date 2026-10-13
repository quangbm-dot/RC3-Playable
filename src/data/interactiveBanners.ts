// Header image of each interactive card (one scene-specific image per card, max 4 cards).
// Generated with Gemini from the story scenes, then compressed (see docs/V81_interactive-format-1.md).
import b1 from "../assets/interactive/optimized/box-banner-1.jpg";
import b2 from "../assets/interactive/optimized/box-banner-2.jpg";
import b3 from "../assets/interactive/optimized/box-banner-3.jpg";
import b4 from "../assets/interactive/optimized/box-banner-4.jpg";

/** node id -> image. Cards without an entry simply have no header image. */
export const INTERACTIVE_BANNERS: Record<string, string> = {
  "c001.n1": b1, // your mother smells the snow on you
  "c001.n2": b2, // Owen at the feast
  "c001.n3": b3, // Cole going over the ridge
  "c002.n1": b4, // the laundry room, the mark appears
};
