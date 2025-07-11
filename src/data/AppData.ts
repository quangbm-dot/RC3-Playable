import { TheSilentWolfsReckoning} from './data';
import type { AppData } from '../types';
import Icon from "../assets/Icon/icon.png";

export const Data_Ver7_01: AppData = {
    appIcon:  Icon,
    appName: 'RedChapter',
    appSubtitle: 'Best Romance Stories',
    titleText: 'Choose Your Story',
    stories: [
        {
            id: '1',
            name: '',
            image: TheSilentWolfsReckoning.image,
            imageTextRemove: TheSilentWolfsReckoning.imageTextRemove,
            bannerText: TheSilentWolfsReckoning.bannerText,
            contentRewrite: TheSilentWolfsReckoning.contentRewrite,
            chapter1: TheSilentWolfsReckoning.chapter1,
            titleImage: TheSilentWolfsReckoning.titleImage,
        },
    ],
};