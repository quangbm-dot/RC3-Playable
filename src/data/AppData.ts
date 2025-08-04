import {theBrandedQueen} from './data';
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
            image: theBrandedQueen.image,
            imageTextRemove: theBrandedQueen.imageTextRemove,
            bannerText: theBrandedQueen.bannerText,
            contentRewrite: theBrandedQueen.contentRewrite,
            chapter1: theBrandedQueen.chapter1,
            titleImage: theBrandedQueen.titleImage,
        },
    ],
};