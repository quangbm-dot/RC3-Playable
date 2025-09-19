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

// types.ts
export interface StoryPath {
  name: string;
  image: string;           // hoặc: string | StaticImageData (nếu Next.js)
  imageTextRemove?: string;
  titleImage?: string;
  bannerText?: string;
  chapter1?: string;
  contentRewrite: string;
}
