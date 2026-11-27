import React, { useCallback, useEffect } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { useIAP, type Purchase } from 'expo-iap';

import { useApp } from '../state/AppContext';
import {
  findRemoveAdsPurchase,
  finishRemoveAdsPurchase,
  isRemoveAdsPurchase,
} from '../utils/iapEntitlement';

/** StoreKit sync — only mount outside Expo Go. */
export function IapBootstrapNative() {
  const { setAdsRemoved, ready } = useApp();

  /**
   * Only upgrade to ads-removed. Never clear local entitlement when StoreKit
   * returns empty (offer codes often lag; wiping would bring ads back).
   */
  const grantIfOwned = useCallback(async () => {
    try {
      const hit = await findRemoveAdsPurchase();
      if (!hit) return;
      await finishRemoveAdsPurchase(hit);
      await setAdsRemoved(true);
    } catch {
      // Store unreachable: leave local flag alone.
    }
  }, [setAdsRemoved]);

  const { connected } = useIAP({
    onPurchaseSuccess: (purchase: Purchase) => {
      if (!isRemoveAdsPurchase(purchase)) return;
      void (async () => {
        await finishRemoveAdsPurchase(purchase);
        await setAdsRemoved(true);
      })();
    },
  });

  useEffect(() => {
    if (!ready || !connected) return;
    void grantIfOwned();
  }, [ready, connected, grantIfOwned]);

  // After redeem sheet / App Store, purchase may appear only on resume.
  useEffect(() => {
    if (!ready || !connected) return;
    const onChange = (state: AppStateStatus) => {
      if (state === 'active') void grantIfOwned();
    };
    const sub = AppState.addEventListener('change', onChange);
    return () => sub.remove();
  }, [ready, connected, grantIfOwned]);

  return null;
}
