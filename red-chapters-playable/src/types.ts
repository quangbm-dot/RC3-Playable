export interface Story {
  id: string;
  name: string;
  /** Readable story title (from the slug), used by Type M. `name` stays empty on purpose. */
  displayName?: string;
  image: string;
  customImage?: string;
  thumbImage?: string;
  title?: string;
  /** Search code shown in Type K (and copied to clipboard) — sourced from the CSV `code` column. */
  code?: string;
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