import {AlphaSRejectedObsession} from './data';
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
            image: AlphaSRejectedObsession.image,
            //chapter1: AlphaSRejectedObsession.chapter1,
            // chapter2: AlphaSRejectedObsession.chapter2,
            // chapter3: AlphaSRejectedObsession.chapter3,
            titleImage: AlphaSRejectedObsession.titleImage,
            //ribbon: AlphaSRejectedObsession.ribbon,
            blurb: AlphaSRejectedObsession.blurb,
            storyTitle: AlphaSRejectedObsession.storyTitle
        }
        
    ],
};
