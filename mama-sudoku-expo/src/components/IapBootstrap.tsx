import React from 'react';

import { isExpoGo } from '../utils/expoEnv';

/** No-op in Expo Go (no ExpoIap native module). */
export function IapBootstrap() {
  if (isExpoGo) return null;
  // Lazy require so Expo Go never loads expo-iap.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { IapBootstrapNative } = require('./IapBootstrapNative') as typeof import('./IapBootstrapNative');
  return <IapBootstrapNative />;
}
