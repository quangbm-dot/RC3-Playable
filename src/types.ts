export interface Story {
  id: string;
  name: string;
  image: string;
  chapter1: string;
  chapter2: string;
  chapter3: string;
  chapter4: string;
  chapter5: string;
  titleImage: string;
  ribbon: string;
  storyTitle: string;
  blurb: string;
}

export interface AppData {
  appIcon: string;
  appName: string;
  appSubtitle: string;
  titleText: string;
  stories: Story[];
}

export interface StoryPath {
  name: string;
  image: string;
  chapter1: string;
  chapter2: string;
  chapter3: string;
  chapter4: string;
  chapter5: string;
  titleImage: string;
  ribbon: string;
  storyTitle: string;
  blurb: string;
} 