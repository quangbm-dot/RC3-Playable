// Per-story seasonal effects. Add a slug here to turn an effect on for that story only.
// Where it shows: Type A (whole screen) and the dark header of Type O.
import type { Story } from "../types";

export type SeasonalEffect = "snow";

export const SEASONAL_EFFECTS: Record<string, SeasonalEffect> = {
  "the-enemy-alphas-christmas-truce": "snow",
};

/** Story slug, read from storyDataInApp ("<slug>:<chapter>"). */
export function storySlug(story: Pick<Story, "storyDataInApp">): string {
  const first = story.storyDataInApp?.[0] ?? "";
  return first.split(":")[0];
}

export function seasonalEffectFor(story: Pick<Story, "storyDataInApp">): SeasonalEffect | null {
  return SEASONAL_EFFECTS[storySlug(story)] ?? null;
}
