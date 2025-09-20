import {SilentHowl} from './data';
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
            image: SilentHowl.image,
            chapters: SilentHowl.chapters,
            chapter1: SilentHowl.chapter1,
            chapter2: SilentHowl.chapter2,
            chapter3: SilentHowl.chapter3,
            titleImage: SilentHowl.titleImage,
            ribbon: SilentHowl.ribbon,
            blurb: SilentHowl.blurb,
            storyTitle: SilentHowl.storyTitle,
            imageTextRemove: SilentHowl.imageTextRemove,
            bannerText: SilentHowl.bannerText,
        }
        
    ],
};
