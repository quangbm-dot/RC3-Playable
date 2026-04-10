function mraidFixInstall() {
const storeUrl = {
    Android: "https://play.google.com/store/apps/details?id=com.next.fantales",
    IOS: "https://apps.apple.com/us/app/id6746925273"
}

  let isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window).MSStream;

  if(isIOS) {
    mraid.open(storeUrl.IOS);
  }

  mraid.open(storeUrl.Android);
}
