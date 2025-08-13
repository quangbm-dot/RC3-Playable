export interface Story {
  id: string;
  name: string;
  image: string;
  chapter1: string;
  titleImage: string;
  ribbon: string;
  storyTitile: string;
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
  titleImage: string;
  ribbon: string;
  storyTitile: string;
  blurb: string;
} 