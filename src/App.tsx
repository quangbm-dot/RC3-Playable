import { StorySelection } from './components/StorySelection';
import { CONFIGS } from './data/configs';
import openLinkApp from './data/openLinkApp';
import { MockData } from './mockData';
// import { useState, useEffect } from 'react';
// import { context } from './provider/Provider';

function App() {
  // const { getMetadata } = useContext(context);

  // const [darkMode, setDarkMode] = useState(() => {
  //   // Check if user has a dark mode preference
  //   if (typeof window !== 'undefined') {
  //     return window.matchMedia('(prefers-color-scheme: dark)').matches;
  //   }
  //   return false;
  // });

  // useEffect(() => {
  //   // Update the document class when dark mode changes
  //   document.documentElement.classList.toggle('dark', darkMode);
  // }, [darkMode]);

  // useEffect(() => {
  //   async function fetchData() {
  //     const metadata = await getMetadata();
  //     console.log("Metadata:", metadata);

  //     // const chapter = await getChapter("wolf-mate", 1);
  //     // console.log("Chapter:", chapter);
  //   }

  //   fetchData();
  // }, []);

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

  return (
    <StorySelection
      data={MockData}
      onCallToAction={handleCallToAction}
    // darkMode={darkMode}
    // onDarkModeToggle={() => setDarkMode(!darkMode)}
    />
  );
}

export default App;
