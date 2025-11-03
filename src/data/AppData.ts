import {
    CrimsonWolfTheRejectedMate,
    ahihi,
    ahehe
} from './data';
import type { AppData } from '../types';
import Icon from "../assets/Icon/icon.png";

const storyMap: Record<string, any> = {
    CrimsonWolfTheRejectedMate,
    ahihi,
    ahehe,
};

const storyName = import.meta.env.VITE_STORY_NAME || 'CrimsonWolfTheRejectedMate';
const selected = storyMap[storyName] || CrimsonWolfTheRejectedMate;

console.log(`Building story: ${storyName}`);

export const Data_Ver7_01: AppData = {
    appIcon: Icon,
    appName: 'Fantales',
    appSubtitle: 'Best Romance Stories',
    titleText: 'Choose Your Story',
    stories: [
        {
            id: '1',
            name: storyName,
            image: selected.image,
            chapter1: selected.chapterText,
            titleImage: selected.titleImage,
            ribbon: selected.ribbonImg,
            blurb: selected.blurb,
            storyTitle: selected.storyTitleImg
        }
    ],
};
