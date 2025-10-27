import {CrimsonWolfTheRejectedMate} from './data';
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
            image: CrimsonWolfTheRejectedMate.image,
            chapter1: CrimsonWolfTheRejectedMate.chapterText,
            titleImage: CrimsonWolfTheRejectedMate.titleImage,
            ribbon: CrimsonWolfTheRejectedMate.ribbonImg,
            blurb: CrimsonWolfTheRejectedMate.blurb,
            storyTitle: CrimsonWolfTheRejectedMate.storyTitleImg
        }
        
    ],
};
