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
        Font: {
            default: false,
            Merriweather: true,
        },
        
        Options: {
            isUseBgGradient: false,
            isUseDarkMode: false,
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
            isShowDarkModeBtn: false,
            versions: [
                {isUse: false},
                {isUse: true},
            ]
        },
        V10_Layout: {
            isUse: false,

        },
        V18_Layout: {
            isUse: true,
        }
    }


    /**
     * @param isShowChapterText có muốn hiện text Chapter ko?
     * @param isChapterHasUnderLine có muốn hiện underline ở chữ Chaper không?
     * @returns configs cho Story
     */
    static Story = {
        isShowChapterText: false,
        isChapterHasUnderLine: true,
    }
}