export interface Story {
  id: string;
  name: string;
  image: string;
  chapter1: string;
}

export interface AppData {
  appIcon: string;
  appName: string;
  appSubtitle: string;
  titleText: string;
  stories: Story[];
} 