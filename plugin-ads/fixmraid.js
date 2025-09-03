function mraidFixInstall() {
const storeUrl = {
    Android: "https://play.google.com/store/apps/details?id=com.red.chapters",
    IOS: "https://apps.apple.com/us/app/redchapters/id6741507676"
}

  if (sys.os == sys.OS.IOS || sys.os == sys.OS.OSX) {
    mraid.open(storeUrl.IOS);
    return;
  }

  mraid.open(storeUrl.Android);
}
