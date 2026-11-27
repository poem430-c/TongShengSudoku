import { NativeModules } from 'react-native';

type ExpoConstantsShape = { appOwnership?: string | null };

function readAppOwnership(): string | null {
  const fromNative = (NativeModules as { ExponentConstants?: ExpoConstantsShape })
    .ExponentConstants?.appOwnership;
  if (typeof fromNative === 'string') return fromNative;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Constants = require('expo-constants').default as ExpoConstantsShape;
    return Constants.appOwnership ?? null;
  } catch {
    return null;
  }
}

/** Expo Go has no AdMob / StoreKit native binaries. */
export const isExpoGo = readAppOwnership() === 'expo';
