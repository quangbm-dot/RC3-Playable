import { EclisebornCrimsionAlphaSCursedMate } from './data';
import type { AppData } from '../types';
import Icon from "../assets/Icon/icon.png";

export const Data_Ver7_01: AppData = {
    appIcon: Icon,
    appName: 'Fantales',
    appSubtitle: 'Best Romance Stories',
    titleText: 'Choose Your Story',
    stories: [
        {
            id: '1',
            name: '',
            image: EclisebornCrimsionAlphaSCursedMate.image,
            chapter1: EclisebornCrimsionAlphaSCursedMate.chapterText,
            titleImage: EclisebornCrimsionAlphaSCursedMate.titleImage,
            ribbon: EclisebornCrimsionAlphaSCursedMate.ribbonImg,
            blurb: EclisebornCrimsionAlphaSCursedMate.blurb,
            storyTitle: EclisebornCrimsionAlphaSCursedMate.storyTitleImg,
            chapterHeaders: EclisebornCrimsionAlphaSCursedMate.ChapterHeader,
            contentEachChapter: EclisebornCrimsionAlphaSCursedMate.ContentEachChapter,
            storyDataInApp: EclisebornCrimsionAlphaSCursedMate.storyDataInApp,
        }
    ],
};
