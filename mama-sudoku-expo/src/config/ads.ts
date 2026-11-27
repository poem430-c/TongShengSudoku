import { Platform } from 'react-native';

/**
 * AdMob unit IDs.
 *
 * - `USE_TEST_ADS: true` → Google sample units (safe while AdMob / Store pending).
 * - After AdMob is Ready, set USE_TEST_ADS false and fill PROD_* below.
 * - Also replace iosAppId / androidAppId in app.json plugin with your real App IDs.
 */
export const USE_TEST_ADS = false;

/** Google sample units — https://developers.google.com/admob/ios/test-ads */
const TEST = {
  iosBanner: 'ca-app-pub-3940256099942544/2934735716',
  androidBanner: 'ca-app-pub-3940256099942544/6300978111',
  iosInterstitial: 'ca-app-pub-3940256099942544/4411468910',
  androidInterstitial: 'ca-app-pub-3940256099942544/1033173712',
};

/** Real iOS units (used only when USE_TEST_ADS is false). Android units later for Play. */
const PROD = {
  iosBanner: 'ca-app-pub-4463467890872326/7129520638',
  iosInterstitial: 'ca-app-pub-4463467890872326/7277694441',
  androidBanner: 'ca-app-pub-3940256099942544/6300978111',
  androidInterstitial: 'ca-app-pub-3940256099942544/1033173712',
};

export function bannerAdUnitId(): string {
  if (USE_TEST_ADS) {
    return Platform.OS === 'ios' ? TEST.iosBanner : TEST.androidBanner;
  }
  return Platform.OS === 'ios' ? PROD.iosBanner : PROD.androidBanner;
}

export function interstitialAdUnitId(): string {
  if (USE_TEST_ADS) {
    return Platform.OS === 'ios' ? TEST.iosInterstitial : TEST.androidInterstitial;
  }
  return Platform.OS === 'ios' ? PROD.iosInterstitial : PROD.androidInterstitial;
}
