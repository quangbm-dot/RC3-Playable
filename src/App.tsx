
import { StorySelection } from './components/StorySelection';
import { mockData } from './mockData';
import { useState, useEffect } from 'react';

function App() {
  const [darkMode, setDarkMode] = useState(() => {
    // Check if user has a dark mode preference
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    // Update the document class when dark mode changes
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const handleCallToAction = () => {
    alert('Call to action clicked! In a real app, this would trigger the app install or continue reading.');
  };

  return (
    // <div></div>
    <StorySelection
      data={mockData}
      onCallToAction={handleCallToAction}
      darkMode={darkMode}
      onDarkModeToggle={() => setDarkMode(!darkMode)}
    />
  );
}

export default App;
