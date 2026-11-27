import { interstitialAdUnitId } from '../config/ads';

type AdsModule = typeof import('react-native-google-mobile-ads');

let ads: AdsModule | null = null;
let initialized = false;
let interstitial: import('react-native-google-mobile-ads').InterstitialAd | null = null;
let interstitialLoaded = false;
let loadingInterstitial = false;

/** Show interstitial every N wins (1 = every solve). */
const INTERSTITIAL_EVERY_N_WINS = 1;
let winsSinceInterstitial = 0;

function loadAdsModule(): AdsModule | null {
  if (ads) return ads;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    ads = require('react-native-google-mobile-ads') as AdsModule;
    return ads;
  } catch {
    return null;
  }
}

/** Call once at app start (after JS ready). Safe in Expo Go (no-op). */
export async function initMobileAds(): Promise<void> {
  if (initialized) return;
  const mod = loadAdsModule();
  if (!mod) return;
  try {
    await mod.default().initialize();
    initialized = true;
    preloadInterstitial();
  } catch {
    initialized = false;
  }
}

export function isAdsNativeReady(): boolean {
  return initialized;
}

function preloadInterstitial() {
  const mod = loadAdsModule();
  if (!mod || loadingInterstitial || interstitialLoaded) return;
  loadingInterstitial = true;
  const unitId = interstitialAdUnitId();
  const ad = mod.InterstitialAd.createForAdRequest(unitId, {
    requestNonPersonalizedAdsOnly: true,
  });

  const unsubLoaded = ad.addAdEventListener(mod.AdEventType.LOADED, () => {
    interstitialLoaded = true;
    loadingInterstitial = false;
  });
  const unsubError = ad.addAdEventListener(mod.AdEventType.ERROR, () => {
    interstitialLoaded = false;
    loadingInterstitial = false;
    interstitial = null;
    unsubLoaded();
    unsubError();
  });
  const unsubClosed = ad.addAdEventListener(mod.AdEventType.CLOSED, () => {
    interstitialLoaded = false;
    interstitial = null;
    unsubLoaded();
    unsubError();
    unsubClosed();
    preloadInterstitial();
  });

  interstitial = ad;
  ad.load();
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Show a win interstitial if frequency allows.
 * Prefer calling BEFORE the win Modal opens (avoids stuck RN overlay).
 * Waits briefly for a preload; skips if none. Always resolves.
 */
export async function showWinInterstitial(adsRemoved: boolean): Promise<void> {
  if (adsRemoved) return;

  winsSinceInterstitial += 1;
  if (winsSinceInterstitial < INTERSTITIAL_EVERY_N_WINS) return;
  winsSinceInterstitial = 0;

  const mod = loadAdsModule();
  if (!mod || !initialized) return;

  // Banner may be ready while interstitial is still loading — wait a short window.
  const deadline = Date.now() + 2500;
  while (
    Date.now() < deadline &&
    (!interstitial || !interstitialLoaded) &&
    (loadingInterstitial || !interstitialLoaded)
  ) {
    if (!interstitial && !loadingInterstitial) preloadInterstitial();
    await wait(100);
  }
  if (!interstitial || !interstitialLoaded) return;

  const ad = interstitial;
  await new Promise<void>((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      unsub();
      unsubErr();
      resolve();
    };
    const unsub = ad.addAdEventListener(mod.AdEventType.CLOSED, finish);
    const unsubErr = ad.addAdEventListener(mod.AdEventType.ERROR, finish);
    try {
      ad.show();
    } catch {
      finish();
      return;
    }
    // Safety: never hang if CLOSED never fires
    setTimeout(finish, 60_000);
  });

  // Brief pause after native ad dismisses so RN can reclaim touch focus
  await wait(300);
}

/** Banner components — null until init (never loads AdMob package in Expo Go). */
export function getBannerComponents(): {
  BannerAd: AdsModule['BannerAd'];
  BannerAdSize: AdsModule['BannerAdSize'];
} | null {
  if (!initialized) return null;
  const mod = loadAdsModule();
  if (!mod) return null;
  return { BannerAd: mod.BannerAd, BannerAdSize: mod.BannerAdSize };
}
