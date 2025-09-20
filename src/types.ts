export interface Story {
  id: string;
  name: string;
  image: string;
  chapters: Chapter[];
  chapter1: string;
  chapter2: string;
  chapter3: string;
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
  chapters: Chapter[];
  chapter1: string;
  chapter2: string;
  chapter3: string;
  titleImage: string;
  ribbon: string;
  storyTitle: string;
  blurb: string;
} 

interface Chapter {
  title: string;
  content: string;
}