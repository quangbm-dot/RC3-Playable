import {TheBandedQueen} from './data';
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
            image: TheBandedQueen.image,
            chapter1: TheBandedQueen.chapter1,
            chapter2: TheBandedQueen.chapter2,
            chapter3: TheBandedQueen.chapter3,
            titleImage: TheBandedQueen.titleImage,
            ribbon: TheBandedQueen.ribbon,
            blurb: TheBandedQueen.blurb,
            storyTitle: TheBandedQueen.storyTitle
        }
        
    ],
};
