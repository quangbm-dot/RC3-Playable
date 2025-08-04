import { theArtOfRuin, TheSilentWolfsReckoning} from './data';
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
            image: theArtOfRuin.image,
            imageTextRemove: theArtOfRuin.imageTextRemove,
            bannerText: theArtOfRuin.bannerText,
            contentRewrite: theArtOfRuin.contentRewrite,
            chapter1: theArtOfRuin.chapter1,
            titleImage: theArtOfRuin.titleImage,
        },
    ],
};