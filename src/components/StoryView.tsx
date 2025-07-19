import type { AppData, Story } from "../types";
import "../styles/animations.css";
import { CONFIGS } from "../data/configs";

import { AudioView } from "./AudioView";
import { DefaultView } from "./DefaultViewe";

interface StoryViewProps {
  data: AppData;
  story: Story;
  onBack: () => void;
  onCallToAction: () => void;
}

export function StoryView({
  data,
  story,
  onBack,
  onCallToAction,
}: StoryViewProps) {
  return (
    <div>
      {CONFIGS.Layout.audioTransition.isUse ? (
        <AudioView data={data} story={story} onCallToAction={onCallToAction} />
      ) : (
        <DefaultView data={data} story={story} onCallToAction={onCallToAction} onBack={onBack}/>
      )}
    </div>
  );
}
