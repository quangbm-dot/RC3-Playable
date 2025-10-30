import {TheCrimsonWolfCharm} from './data';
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
            image: TheCrimsonWolfCharm.image,
            chapter1: TheCrimsonWolfCharm.chapterText,
            titleImage: TheCrimsonWolfCharm.titleImage,
            ribbon: TheCrimsonWolfCharm.ribbonImg,
            blurb: TheCrimsonWolfCharm.blurb,
            storyTitle: TheCrimsonWolfCharm.storyTitleImg
        }
        
    ],
};
