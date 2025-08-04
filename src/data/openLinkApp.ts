const storeUrl = {
    Android: "https://play.google.com/store/apps/details?id=com.red.chapters", //"https://play.google.com/store/apps/details?id=com.next.fantales"
    IOS: "https://apps.apple.com/us/app/redchapters/id6741507676" //"https://apps.apple.com/us/app/id6746925273"
}

export default function openLinkApp() {
    let isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;

    if ((window as any).openAppStore) (window as any).openAppStore();
    else if ((window as any).ExitApi) (window as any).ExitApi();
    else if ((window as any).dapi?.openStoreUrl) (window as any).dapi.openStoreUrl();
    else if ((window as any).FbPlayableAd?.onCTAClick) (window as any).FbPlayableAd.onCTAClick();
    else if ((window as any).install) {
        (window as any).install();
        (window as any).gameEnd && (window as any).gameEnd();
    }
    else if ((window as any).mraid) {
        const mraid = (window as any).mraid;
        if (isIOS) mraid.open(storeUrl.IOS);
        else mraid.open(storeUrl.Android);
    }
    else if ((window as any).callSDK) (window as any).callSDK('download');
    else alert('Open Link App');
}
