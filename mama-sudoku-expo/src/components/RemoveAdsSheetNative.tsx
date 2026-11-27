import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { isUserCancelledError, useIAP, type Purchase } from 'expo-iap';

import { REMOVE_ADS_PRODUCT_ID } from '../config/iap';
import { useApp } from '../state/AppContext';
import {
  findRemoveAdsPurchase,
  finishRemoveAdsPurchase,
  isRemoveAdsPurchase,
} from '../utils/iapEntitlement';

type Props = {
  visible: boolean;
  onClose: () => void;
};

/**
 * Apple-compliant remove-ads: StoreKit purchase, restore, and Offer Code sheet.
 * No custom secret codes (Guideline 3.1.1). Mount only outside Expo Go.
 */
export function RemoveAdsSheetNative({ visible, onClose }: Props) {
  const { colors, t, setAdsRemoved } = useApp();
  const [busy, setBusy] = useState(false);
  const awaitingRestore = useRef(false);
  const thanksShown = useRef(false);

  const applyEntitlement = useCallback(
    async (purchase: Purchase, showThanks: boolean) => {
      await finishRemoveAdsPurchase(purchase);
      await setAdsRemoved(true);
      awaitingRestore.current = false;
      setBusy(false);
      if (showThanks && !thanksShown.current) {
        thanksShown.current = true;
        Alert.alert(t.removeAdsThanksTitle, t.removeAdsThanksBody, [
          { text: 'OK', onPress: onClose },
        ]);
      }
    },
    [onClose, setAdsRemoved, t],
  );

  const {
    connected,
    products,
    fetchProducts,
    requestPurchase,
    restorePurchases,
    getAvailablePurchases,
    availablePurchases,
    openRedeemOfferCode,
  } = useIAP({
    onPurchaseSuccess: (purchase) => {
      if (isRemoveAdsPurchase(purchase)) {
        void applyEntitlement(purchase, true);
      }
    },
    onPurchaseError: (error) => {
      setBusy(false);
      if (isUserCancelledError(error)) return;
      Alert.alert(t.removeAds, error.message || t.removeAdsError);
    },
  });

  useEffect(() => {
    if (!visible) {
      thanksShown.current = false;
      return;
    }
    if (!connected) return;
    void fetchProducts({ skus: [REMOVE_ADS_PRODUCT_ID], type: 'in-app' }).catch(() => {});
  }, [visible, connected, fetchProducts]);

  useEffect(() => {
    if (!awaitingRestore.current) return;
    const hit = availablePurchases.find(isRemoveAdsPurchase);
    if (hit) {
      void applyEntitlement(hit, true);
    }
  }, [availablePurchases, applyEntitlement]);

  const product = products.find((p) => p.id === REMOVE_ADS_PRODUCT_ID);
  // Only App Store price — no hardcoded fallback (avoids HK$18 → $1.99 flash).
  const priceLabel =
    (product as { displayPrice?: string } | undefined)?.displayPrice ?? '…';

  const reconcileOwned = async (showThanks: boolean): Promise<boolean> => {
    const hit = await findRemoveAdsPurchase();
    if (!hit) return false;
    await applyEntitlement(hit, showThanks);
    return true;
  };

  const onBuy = async () => {
    if (!connected) {
      Alert.alert(t.removeAds, t.removeAdsUnavailable);
      return;
    }
    setBusy(true);
    try {
      await requestPurchase({
        request: {
          apple: { sku: REMOVE_ADS_PRODUCT_ID },
          google: { skus: [REMOVE_ADS_PRODUCT_ID] },
        },
        type: 'in-app',
      });
    } catch (e) {
      setBusy(false);
      const msg = e instanceof Error ? e.message : t.removeAdsError;
      Alert.alert(t.removeAds, msg);
    }
  };

  const onRestore = async () => {
    if (!connected) {
      Alert.alert(t.removeAds, t.removeAdsUnavailable);
      return;
    }
    setBusy(true);
    awaitingRestore.current = true;
    try {
      await restorePurchases();
      if (await reconcileOwned(true)) return;
      await getAvailablePurchases({ onlyIncludeActiveItemsIOS: true });
      setTimeout(() => {
        if (awaitingRestore.current) {
          awaitingRestore.current = false;
          setBusy(false);
          Alert.alert(t.removeAds, t.removeAdsRestoreEmpty);
        }
      }, 2000);
    } catch {
      awaitingRestore.current = false;
      setBusy(false);
      Alert.alert(t.removeAds, t.removeAdsError);
    }
  };

  const onRedeem = async () => {
    if (Platform.OS !== 'ios') {
      Alert.alert(t.removeAds, t.removeAdsRedeemIosOnly);
      return;
    }
    if (!connected) {
      Alert.alert(t.removeAds, t.removeAdsUnavailable);
      return;
    }

    // Close our modal first so StoreKit can present on a clean window scene.
    onClose();
    await new Promise((r) => setTimeout(r, 450));

    setBusy(true);
    awaitingRestore.current = true;
    try {
      // Usually null on current iOS; purchase arrives via listener / sync.
      const redeemed = await openRedeemOfferCode();
      if (redeemed && isRemoveAdsPurchase(redeemed as Purchase)) {
        await applyEntitlement(redeemed as Purchase, true);
        return;
      }

      for (let i = 0; i < 5 && awaitingRestore.current; i += 1) {
        if (await reconcileOwned(true)) return;
        await new Promise((r) => setTimeout(r, 800));
      }

      if (awaitingRestore.current) {
        Alert.alert(t.removeAdsRedeemTitle, t.removeAdsRedeemHint, [
          { text: 'OK' },
          {
            text: t.removeAdsRestore,
            onPress: () => {
              void onRestore();
            },
          },
        ]);
      }
    } catch (e) {
      awaitingRestore.current = false;
      if (isUserCancelledError(e as never)) return;
      const msg = e instanceof Error ? e.message : t.removeAdsError;
      Alert.alert(t.removeAds, msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[styles.card, { backgroundColor: colors.surface }]}
          onPress={(e) => e.stopPropagation()}
        >
          <Text style={[styles.title, { color: colors.accent }]}>{t.removeAds}</Text>
          <Text style={[styles.body, { color: colors.inkSoft }]}>{t.removeAdsDesc}</Text>

          {busy ? (
            <ActivityIndicator color={colors.accent} style={{ marginVertical: 16 }} />
          ) : (
            <View>
              <Pressable
                style={[styles.primary, { backgroundColor: colors.accent }]}
                onPress={onBuy}
              >
                <Text style={styles.primaryText}>
                  {t.removeAdsBuy} · {priceLabel}
                </Text>
              </Pressable>

              <Pressable
                style={[styles.secondary, { borderColor: colors.accent }]}
                onPress={onRestore}
              >
                <Text style={[styles.secondaryText, { color: colors.accent }]}>
                  {t.removeAdsRestore}
                </Text>
              </Pressable>

              <Pressable
                style={[styles.secondary, { borderColor: colors.gridLine }]}
                onPress={onRedeem}
              >
                <Text style={[styles.secondaryText, { color: colors.ink }]}>
                  {t.removeAdsRedeem}
                </Text>
              </Pressable>
            </View>
          )}

          <Pressable onPress={onClose} style={styles.cancel}>
            <Text style={{ color: colors.inkSoft, fontWeight: '700' }}>{t.back}</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    borderRadius: 14,
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 8,
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 16,
  },
  primary: {
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  primaryText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  secondary: {
    borderRadius: 10,
    borderWidth: 1.5,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  secondaryText: { fontWeight: '800', fontSize: 15 },
  cancel: { alignItems: 'center', paddingTop: 6 },
});
