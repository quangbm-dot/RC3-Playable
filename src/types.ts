export interface Story {
  id: string;
  name: string;
    image: string;
  titleImage: string;
  bannerText: string;
  imageTextRemove: string
  chapter1: string;
  contentRewrite: string;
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
  titleImage: string;
  bannerText: string;
  imageTextRemove: string
  chapter1: string;
  contentRewrite: string;
} 