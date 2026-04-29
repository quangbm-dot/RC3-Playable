import type { AppData, Story } from "../types";
import "../styles/animations.css";
import { CONFIGS } from "../data/configs";

import { AudioView } from "./AudioView";
import { DefaultView } from "./DefaultViewe";
import { LightView } from "./LightView";
import { MagazineView } from "./MagazineView";
import { ReaderAppView } from "./ReaderAppView";

interface StoryViewProps {
  data: AppData;
  story: Story;
  onBack: () => void;
  onCallToAction: () => void;
  typeOverride?: 'A' | 'B' | 'C' | 'D';
}

export function StoryView({
  data,
  story,
  onBack,
  onCallToAction,
  typeOverride,
}: StoryViewProps) {
  if (CONFIGS.Layout.audioTransition.isUse) {
    return <AudioView data={data} story={story} onCallToAction={onCallToAction} />;
  }

  const type = typeOverride ?? CONFIGS.Layout.playableType;
  if (type === "B") {
    return <LightView data={data} story={story} onBack={onBack} onCallToAction={onCallToAction} />;
  }
  if (type === "C") {
    return <MagazineView data={data} story={story} onBack={onBack} onCallToAction={onCallToAction} />;
  }
  if (type === "D") {
    return <ReaderAppView data={data} story={story} onBack={onBack} onCallToAction={onCallToAction} />;
  }
  return <DefaultView data={data} story={story} onBack={onBack} onCallToAction={onCallToAction} />;
}
