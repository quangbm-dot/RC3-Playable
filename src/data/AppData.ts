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
            chapter1: TheCrimsonWolfCharm.chapter1,
            chapter2: TheCrimsonWolfCharm.chapter2,
            chapter3: TheCrimsonWolfCharm.chapter3,
            chapter4: TheCrimsonWolfCharm.chapter4,
            chapter5: TheCrimsonWolfCharm.chapter5,
            titleImage: TheCrimsonWolfCharm.titleImage,
            ribbon: TheCrimsonWolfCharm.ribbon,
            blurb: TheCrimsonWolfCharm.blurb,
            storyTitle: TheCrimsonWolfCharm.storyTitle
        }
        
    ],
};
