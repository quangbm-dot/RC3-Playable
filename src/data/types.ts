export interface Story {
  id: string;
  name: string;
  image: string;
  chapter1: string;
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
export type StoryPath = {
  name: string,
  image: string,
  customImg?: string,
  thumbImg?: string,
  title?: string,
  /** Search code shown in Type K (and copied to clipboard) — sourced from the CSV `code` column. */
  code?: string,
  titleImage: string,
  chapterText: string,
  ribbonImg: string,
  storyTitleImg: string,
  blurb: string,
  ChapterHeader: string[],
  ContentEachChapter: string[],
  storyDataInApp: string[],
};