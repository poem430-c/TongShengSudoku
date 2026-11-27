import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MODE_META } from '../config/gameConfig';
import { useApp } from '../state/AppContext';
import type { RootStackParamList } from '../navigation/types';
import { isRedCalendarDay } from '../utils/holidays';

export function FavoritesScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { colors, t, favorites, loadSaved, removeFavorite, adsRemoved } = useApp();

  const ink = isRedCalendarDay() ? colors.calendarInkRed : colors.calendarInk;
  const paper = colors.calendarPaper;

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.bg }]}
      edges={adsRemoved ? undefined : ['top', 'left', 'right']}
    >
      <ScrollView contentContainerStyle={styles.pad}>
        <View style={styles.topBar}>
          <Pressable onPress={() => nav.goBack()} hitSlop={8}>
            <Text style={[styles.back, { color: ink }]}>{t.back}</Text>
          </Pressable>
          <Text style={[styles.title, { color: ink }]}>★ {t.favorites}</Text>
          <View style={{ width: 48 }} />
        </View>

        <View style={[styles.frame, { borderColor: ink, backgroundColor: paper }]}>
          {favorites.length === 0 ? (
            <Text style={{ color: colors.inkSoft, fontSize: 16, lineHeight: 24 }}>
              {t.favoritesEmpty}
            </Text>
          ) : (
            favorites.map((f) => (
              <View
                key={f.id}
                style={[
                  styles.favRow,
                  { backgroundColor: colors.surface, borderColor: colors.gridLine },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.ink, fontWeight: '700', fontSize: 17 }}>
                    {MODE_META[f.mode].label} · {t.difficultyLabel(f.difficulty)}
                  </Text>
                  <Text style={{ color: colors.inkSoft, fontSize: 14, marginTop: 4 }}>
                    {t.errors} {f.errorCount} · {t.score} {f.score}
                  </Text>
                </View>
                <Pressable
                  onPress={() => {
                    loadSaved(f);
                    nav.navigate('Game');
                  }}
                  style={[styles.smallBtn, { backgroundColor: ink }]}
                >
                  <Text style={{ color: '#fff', fontWeight: '700' }}>{t.continuePuzzle}</Text>
                </Pressable>
                <Pressable onPress={() => removeFavorite(f.id)} style={{ marginLeft: 8 }}>
                  <Text style={{ color: colors.error, fontWeight: '700' }}>{t.removeFavorite}</Text>
                </Pressable>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  pad: { padding: 16, paddingBottom: 40 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  back: { fontWeight: '800', fontSize: 17 },
  title: { fontSize: 18, fontWeight: '900' },
  frame: {
    borderWidth: 2,
    borderRadius: 4,
    padding: 14,
  },
  favRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 10,
    gap: 8,
  },
  smallBtn: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 8 },
});
