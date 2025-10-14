import {MoonbornDominion} from './data';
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
            image: MoonbornDominion.image,
            chapter1: MoonbornDominion.chapter1,
            chapter2: MoonbornDominion.chapter2,
            chapter3: MoonbornDominion.chapter3,
            chapter4: MoonbornDominion.chapter4,
            chapter5: MoonbornDominion.chapter5,
            titleImage: MoonbornDominion.titleImage,
            ribbon: MoonbornDominion.ribbon,
            blurb: MoonbornDominion.blurb,
            storyTitle: MoonbornDominion.storyTitle
        }
        
    ],
};
