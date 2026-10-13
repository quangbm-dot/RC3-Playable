const storeUrl = {
    Android: "https://play.google.com/store/apps/details?id=com.next.red.chapters",
    IOS: "https://apps.apple.com/us/app/id6763258930"
}

export default function openLinkApp() {
    let isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;

    if ((window as any).openAppStore) (window as any).openAppStore();
    else if ((window as any).ExitApi) {
        // Google Ads: ExitApi is an object (ExitApi.exit()), not a function.
        const exitApi = (window as any).ExitApi;
        if (typeof exitApi.exit === 'function') exitApi.exit();
        else if (typeof exitApi === 'function') exitApi();
    }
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
