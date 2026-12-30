// Per-story focus point for the cover in the half-cover header (Types A, B, C, H).
// The header crops the portrait cover; by default it keeps the centre, which cuts the faces
// when they sit high in the artwork. Add a slug here with a CSS object-position to fix that.
import type { Story } from "../types";
import { storySlug } from "./seasonalEffects";

export const COVER_FOCUS: Record<string, string> = {
  // faces are in the top quarter of the artwork
  "the-enemy-alphas-christmas-truce": "50% 0%",
  "the-ceos-secret-son": "50% 0%",
  "the-mafia-wife-walked-away": "50% 25%",
  "the-three-alphas-who-begged-for-me": "50% 0%",
};

/** object-position for the cover of this story, or undefined for the default (centre). */
export function coverFocusFor(story: Pick<Story, "storyDataInApp">): string | undefined {
  return COVER_FOCUS[storySlug(story)];
}
