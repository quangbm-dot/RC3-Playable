import { useState, useMemo } from 'react';
import { StorySelection } from './components/StorySelection';
import { DevPreviewPanel } from './components/DevPreviewPanel';
import { CONFIGS } from './data/configs';
import openLinkApp from './data/openLinkApp';
import { MockData } from './mockData';
import { devStories, devStoriesMeta } from './data/devStories';
import type { AppData } from './types';

type PlayableType = 'A' | 'B' | 'C' | 'D';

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

  const devEnabled = import.meta.env.DEV && devStories.length > 0;

  const [devIndex, setDevIndex] = useState(0);
  const [devType, setDevType] = useState<PlayableType>(() => CONFIGS.Layout.playableType);

  const devAppData: AppData = useMemo(
    () => ({ ...MockData, stories: devStories }),
    [],
  );

  if (devEnabled) {
    const total = devStories.length;
    return (
      <>
        <DevPreviewPanel
          total={total}
          index={devIndex}
          type={devType}
          meta={devStoriesMeta[devIndex]}
          onPrev={() => setDevIndex((i) => (i - 1 + total) % total)}
          onNext={() => setDevIndex((i) => (i + 1) % total)}
          onTypeChange={(t) => setDevType(t)}
        />
        <StorySelection
          data={devAppData}
          onCallToAction={handleCallToAction}
          typeOverride={devType}
          selectedStoryIndex={devIndex}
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
