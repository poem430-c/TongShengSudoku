import {
  currentEntitlementIOS,
  finishTransaction,
  getAvailablePurchases,
  syncIOS,
  type Purchase,
} from 'expo-iap';
import { Platform } from 'react-native';

import { REMOVE_ADS_PRODUCT_ID } from '../config/iap';

export function isRemoveAdsPurchase(p: Purchase): boolean {
  const raw = p as { productId?: string; id?: string; sku?: string };
  const id = raw.productId ?? raw.sku ?? raw.id;
  return id === REMOVE_ADS_PRODUCT_ID;
}

/**
 * After offer-code redeem / restore: sync StoreKit, then look up the
 * non-consumable entitlement. Returns the matching purchase if owned.
 */
export async function findRemoveAdsPurchase(): Promise<Purchase | null> {
  if (Platform.OS === 'ios') {
    try {
      await syncIOS();
    } catch {
      // Offline / cancelled — still try local entitlements.
    }
    try {
      const ent = await currentEntitlementIOS(REMOVE_ADS_PRODUCT_ID);
      if (ent && isRemoveAdsPurchase(ent as Purchase)) {
        return ent as Purchase;
      }
    } catch {
      // Fall through to available purchases.
    }
  }

  try {
    const purchases =
      (await getAvailablePurchases({
        onlyIncludeActiveItemsIOS: true,
      })) ?? [];
    return purchases.find(isRemoveAdsPurchase) ?? null;
  } catch {
    return null;
  }
}

export async function finishRemoveAdsPurchase(purchase: Purchase): Promise<void> {
  try {
    await finishTransaction({ purchase, isConsumable: false });
  } catch {
    // Already finished is fine.
  }
}
