import { BloodMoonSBargain} from './data';
import type { AppData } from '../types';
import Icon from "../assets/Icon/icon.png";


export const Data_Ver7_01: AppData = {
    appIcon: Icon,
    appName: 'RedChapter',
    appSubtitle: 'Best Romance Stories',
    titleText: 'Choose Your Story',
    stories: [
        {
            id: '1',
            name: BloodMoonSBargain.name,
            image: BloodMoonSBargain.image,
            chapter1: BloodMoonSBargain.chapter1,
            titleImage: BloodMoonSBargain.titleImage,
            ribbon: BloodMoonSBargain.ribbon,
            storyTitile: BloodMoonSBargain.storyTitile,
            blurb: BloodMoonSBargain.blurb,
        },
    ],
};