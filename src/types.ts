export interface Story {
  id: string;
  name: string;
  image: string;
  customImage?: string;
  thumbImage?: string;
  title?: string;
  chapter1: string;
  titleImage: string;
  ribbon: string;
  storyTitle: string;
  blurb: string;
  chapterHeaders: string[];
  contentEachChapter: string[],
  storyDataInApp: string[]
}


export interface AppData {
  appIcon: string;
  appName: string;
  appSubtitle: string;
  titleText: string;
  stories: Story[];
}


export type StoryPath = {
  name: string,
  image: string,
  titleImage: string,
  chapterText: string
};