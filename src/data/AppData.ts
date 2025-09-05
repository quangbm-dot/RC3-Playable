import {TheBloodStainedContract} from './data';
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
            image: TheBloodStainedContract.image,
            //chapter1: TheBloodStainedContract.chapter1,
            // chapter2: TheBloodStainedContract.chapter2,
            // chapter3: TheBloodStainedContract.chapter3,
            titleImage: TheBloodStainedContract.titleImage,
            //ribbon: TheBloodStainedContract.ribbon,
            blurb: TheBloodStainedContract.blurb,
            storyTitle: TheBloodStainedContract.storyTitle
        }
        
    ],
};
