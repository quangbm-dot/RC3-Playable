import {WhispersInTheDark} from './data';
import type { AppData } from '../types';
import Icon from "../assets/Icon/icon.png";

export const Data_Ver7_01: AppData = {
    appIcon:  Icon,
    appName: 'Fantales',
    appSubtitle: 'Best Romance Stories',
    titleText: 'Choose Your Story',
    stories: [
        {
            id: '1',
            name: '',
            image: WhispersInTheDark.image,
            imageTextRemove: WhispersInTheDark.imageTextRemove,
            bannerText: WhispersInTheDark.bannerText,
            contentRewrite: WhispersInTheDark.contentRewrite,
            chapter1: WhispersInTheDark.chapter1,
            titleImage: WhispersInTheDark.titleImage,
        },
    ],
};