import React from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text } from 'react-native';

import { isExpoGo } from '../utils/expoEnv';
import { useApp } from '../state/AppContext';

type Props = {
  visible: boolean;
  onClose: () => void;
};

/** Expo Go stub — layout / flag testing only (no StoreKit). */
function RemoveAdsSheetExpoGo({ visible, onClose }: Props) {
  const { colors, t, setAdsRemoved } = useApp();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[styles.card, { backgroundColor: colors.surface }]}
          onPress={(e) => e.stopPropagation()}
        >
          <Text style={[styles.title, { color: colors.accent }]}>{t.removeAds}</Text>
          <Text style={[styles.body, { color: colors.inkSoft }]}>
            Expo Go 唔支援購買。可用下面掣暫時隱藏廣告位，方便睇布局（正式版用 App Store）。
          </Text>
          <Pressable
            style={[styles.primary, { backgroundColor: colors.accent }]}
            onPress={() => {
              void setAdsRemoved(true);
              onClose();
            }}
          >
            <Text style={styles.primaryText}>暫時隱藏廣告位</Text>
          </Pressable>
          <Pressable
            style={[styles.secondary, { borderColor: colors.gridLine }]}
            onPress={() => {
              Alert.alert(t.removeAds, '購買／優惠碼請用 TestFlight 或正式版測試。');
            }}
          >
            <Text style={[styles.secondaryText, { color: colors.ink }]}>了解</Text>
          </Pressable>
          <Pressable onPress={onClose} style={styles.cancel}>
            <Text style={{ color: colors.inkSoft, fontWeight: '700' }}>{t.back}</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export function RemoveAdsSheet(props: Props) {
  if (isExpoGo) return <RemoveAdsSheetExpoGo {...props} />;
  // Lazy require so Expo Go never loads expo-iap.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { RemoveAdsSheetNative } = require('./RemoveAdsSheetNative') as typeof import('./RemoveAdsSheetNative');
  return <RemoveAdsSheetNative {...props} />;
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
