function mraidFixInstall() {
  const storeUrl = {
    Android: "https://play.google.com/store/apps/details?id=com.next.fantales",
    IOS: "https://apps.apple.com/us/app/id6746925273"
  }

  if (sys.os == sys.OS.IOS || sys.os == sys.OS.OSX) {
    mraid.open(storeUrl.IOS);
    return;
  }

  mraid.open(storeUrl.Android);
}
