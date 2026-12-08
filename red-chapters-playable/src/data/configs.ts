export class CONFIGS {
    static Dev = {
        isDebug: false,
    }


    /**
     * @param isUseBgGradient có dùng bg gradient ko (từ trên xuống dưới có 1 lớp mờ trắng)
     * @param isUseDarkMode dùng dark mode ko?
     * @param isHasNav có muốn hiện Nav (thanh điều hướng không?)
     * @param refUrl chỉ để check giao diện sẽ ntn, dont touch!
     * @param isUse là có dùng layout này ko?
     * @param isUseAudioTransition là có dùng highlight Text ko?
     * @returns dùng layout nào thì set thành layout đó
     */
    static Layout = {
        /**
         * @param playableType 'A' = dark mode (DefaultView), 'B' = white mode (LightView), 'C' = editorial magazine cream #F2EADD (MagazineView), 'D' = reader app mock (ReaderAppView), 'E' = hot search rotating cover deck (HotSearchView), 'F' = hot home with 4-story grid + per-story reader (HomeFormatView), 'G' = dark + scroll hint + delayed CTA (DefaultGView), 'H' = white + scroll hint + delayed CTA (LightHView), 'I' = whisper card single-story w/ blurred cover bg (WhisperView), 'K' = static search-card landing (SearchCardView), 'L' = white + sticky header banner + pink Keep Reading pill (HeaderBannerView), 'M' = white + sticky app-logo/title head + cover + pink Continue reading button with hand (BrandHeadView), 'N' = grey sticky app bar (icon + name + Install) + sticky title + square cover + gradient bottom CTA (AppBarView), 'O' = blurred-cover header + stats + white rounded text sheet + red Continue pill with ring/hand (BlurHeadView)
         */
        playableType: 'A' as 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'K' | 'L' | 'M' | 'N' | 'O',

        Font: {
            default: true,
            Merriweather: true,
        },

        Options: {
            isUseBgGradient: true,
            isUseDarkMode: true,
            isHasNav: false,
            isUseBannerMode: false,
            isUseBtnZoomInOutAnim: true,
        },

        fullCorverBook: {
            refUrl: "https://docs.google.com/presentation/d/1KEYMxnmJQllIuC7738B4Xu45T9J64Psk3fSDnV2fbYk/edit?slide=id.g36be8455fe1_0_16#slide=id.g36be8455fe1_0_16",
            isUse: false,
        },
        halfCoverBook: {
            refUrl: "https://docs.google.com/presentation/d/1KEYMxnmJQllIuC7738B4Xu45T9J64Psk3fSDnV2fbYk/edit?slide=id.g36be8455fe1_0_1#slide=id.g36be8455fe1_0_1",
            isUse: false,
        },
        audioTransition: {
            refUrl: "https://heavy-byte-03094827.figma.site/",
            isUse: false,
            isWordHightlight: false,
            isParagraphHightlight: true,
            isShowDarkModeBtn: true,
            versions: [
                { isUse: false },
                { isUse: true },
            ]
        },
        V10_Layout: {
            isUse: true,

        },
        V18_Layout: {
            isUse: false,
        }
    }


    /**
     * @param isShowChapterText có muốn hiện text Chapter ko?
     * @param isChapterHasUnderLine có muốn hiện underline ở chữ Chaper không?
     * @returns configs cho Story
     */
    static Story = {
        isShowChapterText: true,
        isChapterHasUnderLine: false,
    }

    /**
     * Interactive cards (V81 interactive format).
     * @param showBoxImages true = show a header image in each interactive box; default false = text-only cards.
     *                      Build-time switch: `node automation/build-interactive.cjs --box-images off`.
     */
    static Interactive = {
        showBoxImages: false,
    }

    /**
     * Event tracking (src/data/trackEvent.ts).
     * @param appLovinPlayableAnalytics true = also report the reading funnel to AppLovin through its predefined
     *        ALPlayableAnalytics events (DISPLAYED, CHALLENGE_STARTED, CHALLENGE_PASS_25/50/75, CHALLENGE_SOLVED,
     *        ENDCARD_SHOWN, CTA_CLICKED). AppLovin has no custom events and only calls it when its SDK defines
     *        window.ALPlayableAnalytics, so other networks are unaffected.
     */
    static Analytics = {
        appLovinPlayableAnalytics: true,
    }
}