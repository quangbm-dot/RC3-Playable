import { SilentHowl} from './data';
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
            image: SilentHowl.image,
            imageTextRemove: SilentHowl.imageTextRemove,
            bannerText: SilentHowl.bannerText,
            contentRewrite: SilentHowl.contentRewrite,
            chapter1: SilentHowl.chapter1,
            titleImage: SilentHowl.titleImage,
        },
    ],
};