import { CurrentStory } from './data';
import type { AppData } from '../types';
import Icon from "../assets/Icon/icon.png";

export const Data_Ver7_01: AppData = {
    appIcon: Icon,
    appName: 'RedChapters',
    appSubtitle: 'Best Romance Stories',
    titleText: 'Choose Your Story',
    stories: [
        {
            id: '1',
            name: '',
            displayName: CurrentStory.name,
            image: CurrentStory.image,
            customImage: CurrentStory.customImg,
            thumbImage: CurrentStory.thumbImg,
            title: CurrentStory.title,
            code: CurrentStory.code,
            chapter1: CurrentStory.chapterText,
            titleImage: CurrentStory.titleImage,
            ribbon: CurrentStory.ribbonImg,
            blurb: CurrentStory.blurb,
            storyTitle: CurrentStory.storyTitleImg,
            chapterHeaders: CurrentStory.ChapterHeader,
            contentEachChapter: CurrentStory.ContentEachChapter,
            storyDataInApp: CurrentStory.storyDataInApp,
        }
    ],
};
