import { useState, useMemo } from 'react';
import { StorySelection } from './components/StorySelection';
import { DevPreviewPanel } from './components/DevPreviewPanel';
import { CONFIGS } from './data/configs';
import openLinkApp from './data/openLinkApp';
import { MockData } from './mockData';
import { devStories, devStoriesMeta } from './data/devStories';
import type { AppData } from './types';

type PlayableType = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'K';

function App() {
  const handleCallToAction = () => {
    openLinkApp();
  };

  const root = document.documentElement;
  const { Font } = CONFIGS.Layout;

  if (Font.Merriweather) {
    root.setAttribute('data-font', 'merriweather');
  } else {
    root.setAttribute('data-font', 'default');
  }

  // Show DevPreviewPanel any time we're in dev mode, regardless of whether
  // the CSV has populated A-D dev stories. Types E and F render their own
  // CSV-driven data and don't need a dev story; A-D fall back to MockData
  // (the production single-story bundle).
  const devEnabled = import.meta.env.DEV;
  const hasDevStories = devStories.length > 0;

  const [devIndex, setDevIndex] = useState(0);
  const [devType, setDevType] = useState<PlayableType>(() => CONFIGS.Layout.playableType);

  const devAppData: AppData = useMemo(
    () => (hasDevStories ? { ...MockData, stories: devStories } : MockData),
    [hasDevStories],
  );

  if (devEnabled) {
    const total = hasDevStories ? devStories.length : devAppData.stories.length;
    return (
      <>
        {CONFIGS.Dev.isShowDevPanelDebug && <DevPreviewPanel
          total={total}
          index={devIndex}
          type={devType}
          meta={hasDevStories ? devStoriesMeta[devIndex] : undefined}
          onPrev={() => setDevIndex((i) => (total > 0 ? (i - 1 + total) % total : 0))}
          onNext={() => setDevIndex((i) => (total > 0 ? (i + 1) % total : 0))}
          onTypeChange={(t) => setDevType(t)}
        />} 
        <StorySelection
          data={devAppData}
          onCallToAction={handleCallToAction}
          typeOverride={devType}
          selectedStoryIndex={hasDevStories ? devIndex : 0}
        />
      </>
    );
  }

  return (
    <StorySelection
      data={MockData}
      onCallToAction={handleCallToAction}
    />
  );
}

export default App;
