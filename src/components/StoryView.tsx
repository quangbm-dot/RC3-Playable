import type { AppData, Story } from "../types";
import "../styles/animations.css";
import { CONFIGS } from "../data/configs";

import { AudioView } from "./AudioView";
import { DefaultView } from "./DefaultViewe";
import { LightView } from "./LightView";
import { MagazineView } from "./MagazineView";
import { ReaderAppView } from "./ReaderAppView";
import { HotSearchView } from "./HotSearchView";
import { HomeFormatView } from "./HomeFormatView";
import { DefaultGView } from "./DefaultGView";
import { LightHView } from "./LightHView";
import { WhisperView } from "./WhisperView";
import { SearchCardView } from "./SearchCardView";
import { HeaderBannerView } from "./HeaderBannerView";
import { AppBarView } from "./AppBarView";
import { BlurHeadView } from "./BlurHeadView";

interface StoryViewProps {
  data: AppData;
  story: Story;
  onBack: () => void;
  onCallToAction: () => void;
  typeOverride?: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'K' | 'L' | 'M' | 'N' | 'O';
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

  console.log("Rendering StoryView with type:", type);

  if (type === "B") {
    return <LightView data={data} story={story} onBack={onBack} onCallToAction={onCallToAction} />;
  }
  if (type === "C") {
    return <MagazineView data={data} story={story} onBack={onBack} onCallToAction={onCallToAction} />;
  }
  if (type === "D") {
    return <ReaderAppView data={data} story={story} onBack={onBack} onCallToAction={onCallToAction} />;
  }
  if (type === "E") {
    return <HotSearchView onCallToAction={onCallToAction} />;
  }
  if (type === "F") {
    return <HomeFormatView onCallToAction={onCallToAction} />;
  }
  if (type === "G") {
    return <DefaultGView data={data} story={story} onBack={onBack} onCallToAction={onCallToAction} />;
  }
  if (type === "H") {
    return <LightHView data={data} story={story} onBack={onBack} onCallToAction={onCallToAction} />;
  }
  if (type === "I") {
    return <WhisperView data={data} story={story} onBack={onBack} onCallToAction={onCallToAction} />;
  }
  if (type === "K") {
    return <SearchCardView data={data} story={story} onBack={onBack} onCallToAction={onCallToAction} />;
  }
  if (type === "L") {
    return <HeaderBannerView data={data} story={story} onBack={onBack} onCallToAction={onCallToAction} />;
  }
  if (type === "M") {
    // Type M = Type A (dark DefaultView) + slow auto-scroll while the reader is idle. (BrandHeadView retired.)
    return <DefaultView data={data} story={story} onBack={onBack} onCallToAction={onCallToAction} autoScroll />;
  }
  if (type === "O") {
    return <BlurHeadView data={data} story={story} onBack={onBack} onCallToAction={onCallToAction} />;
  }
  if (type === "N") {
    return <AppBarView data={data} story={story} onBack={onBack} onCallToAction={onCallToAction} />;
  }
  return <DefaultView data={data} story={story} onBack={onBack} onCallToAction={onCallToAction} />;
}
