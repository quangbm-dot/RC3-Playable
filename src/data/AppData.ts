import {CrimsonWolfTheRejectedMate} from './data';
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
            image: CrimsonWolfTheRejectedMate.image,
            chapter1: CrimsonWolfTheRejectedMate.chapter1,
            chapter2: CrimsonWolfTheRejectedMate.chapter2,
            chapter3: CrimsonWolfTheRejectedMate.chapter3,
            chapter4: CrimsonWolfTheRejectedMate.chapter4,
            chapter5: CrimsonWolfTheRejectedMate.chapter5,
            titleImage: CrimsonWolfTheRejectedMate.titleImage,
            ribbon: CrimsonWolfTheRejectedMate.ribbon,
            blurb: CrimsonWolfTheRejectedMate.blurb,
            storyTitle: CrimsonWolfTheRejectedMate.storyTitle
        }
        
    ],
};
