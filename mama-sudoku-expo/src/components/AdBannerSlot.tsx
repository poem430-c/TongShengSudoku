import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getBannerComponents, isAdsNativeReady } from '../ads/adsService';
import { bannerAdUnitId, USE_TEST_ADS } from '../config/ads';
import { useApp } from '../state/AppContext';
import { RemoveAdsSheet } from './RemoveAdsSheet';

/** Banner row height (remove-ads link sits below, not overlaid). */
export const AD_BANNER_HEIGHT = 50;
/** Approx total slot: banner + remove link + home-indicator padding (GameScreen layout). */
export const AD_BANNER_SLOT_RESERVE = 96;

/** Bottom AdMob banner + remove-ads link underneath. */
export function AdBannerSlot() {
  const insets = useSafeAreaInsets();
  const { adsRemoved, colors, t, darkMode } = useApp();
  const [nativeOk, setNativeOk] = useState(isAdsNativeReady());
  const [bannerFailed, setBannerFailed] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const banner = getBannerComponents();

  useEffect(() => {
    const tmr = setTimeout(() => setNativeOk(isAdsNativeReady()), 500);
    return () => clearTimeout(tmr);
  }, []);

  if (adsRemoved) return null;

  const bottomPad = Math.max(insets.bottom, 4);
  const showReal = nativeOk && banner && !bannerFailed;
  const { BannerAd, BannerAdSize } = banner ?? {};

  return (
    <>
      <View
        style={[
          styles.wrap,
          {
            paddingBottom: bottomPad,
            backgroundColor: darkMode ? '#252A33' : '#EDE6DC',
            borderTopColor: colors.gridLine,
          },
        ]}
      >
        <View style={styles.bannerRow}>
          {showReal && BannerAd && BannerAdSize ? (
            <BannerAd
              unitId={bannerAdUnitId()}
              size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
              requestOptions={{ requestNonPersonalizedAdsOnly: true }}
              onAdFailedToLoad={() => setBannerFailed(true)}
            />
          ) : (
            <Text style={[styles.label, { color: colors.inkSoft }]}>
              {t.adPlaceholder}
              {USE_TEST_ADS ? ' · test' : ''}
            </Text>
          )}
        </View>
        <Pressable onPress={() => setSheetOpen(true)} hitSlop={6} style={styles.removeRow}>
          <Text style={[styles.removeLink, { color: colors.accent }]}>{t.removeAds}</Text>
        </Pressable>
      </View>
      <RemoveAdsSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  bannerRow: {
    minHeight: AD_BANNER_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  removeRow: {
    alignItems: 'center',
    paddingTop: 2,
    paddingBottom: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  removeLink: {
    fontSize: 11,
    fontWeight: '800',
    textDecorationLine: 'underline',
  },
});
