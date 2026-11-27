import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Difficulty, SudokuMode } from '../config/gameConfig';
import { MODE_META } from '../config/gameConfig';
import { useApp } from '../state/AppContext';
import type { RootStackParamList } from '../navigation/types';
import { isRedCalendarDay } from '../utils/holidays';

export function CasualPlayScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    colors,
    t,
    startNewGame,
    isGenerating,
    adsRemoved,
    preferredMode,
    preferredDifficulty,
    rememberCasualPrefs,
  } = useApp();

  const [mode, setMode] = useState<SudokuMode>(preferredMode);
  const [difficulty, setDifficulty] = useState<Difficulty>(preferredDifficulty);
  const [starting, setStarting] = useState(false);

  const ink = isRedCalendarDay() ? colors.calendarInkRed : colors.calendarInk;
  const paper = colors.calendarPaper;

  const diffColor = (d: Difficulty) =>
    d === 'easy' ? colors.accent : d === 'medium' ? colors.user : colors.warm;

  const onStart = async () => {
    setStarting(true);
    try {
      rememberCasualPrefs(mode, difficulty);
      // Navigate first so Game can show the 3×3 number loading animation.
      nav.navigate('Game');
      await startNewGame(mode, difficulty);
    } finally {
      setStarting(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.bg }]}
      edges={adsRemoved ? undefined : ['top', 'left', 'right']}
    >
      <View style={styles.pad}>
        <View style={styles.topBar}>
          <Pressable onPress={() => nav.goBack()} hitSlop={8}>
            <Text style={[styles.back, { color: ink }]}>{t.back}</Text>
          </Pressable>
        </View>

        <View style={[styles.frame, { borderColor: ink, backgroundColor: paper }]}>
          <Text style={[styles.title, { color: ink }]}>{t.casualPlay}</Text>

          <Text style={[styles.section, { color: colors.ink }]}>{t.chooseBoard}</Text>
          <View style={styles.row}>
            {(['classic9', 'large12'] as SudokuMode[]).map((m) => {
              const selected = mode === m;
              return (
                <Pressable
                  key={m}
                  onPress={() => setMode(m)}
                  style={[
                    styles.modeCard,
                    {
                      backgroundColor: selected ? colors.accentSoft : colors.surface,
                      borderColor: selected ? ink : colors.gridLine,
                    },
                  ]}
                >
                  <Text style={[styles.modeTitle, { color: colors.ink }]}>
                    {MODE_META[m].label}
                  </Text>
                  <Text style={{ color: colors.inkSoft, fontSize: 14 }}>
                    {t.modeDescription(m)}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.section, { color: colors.ink }]}>{t.chooseDifficulty}</Text>
          {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => {
            const selected = difficulty === d;
            const c = diffColor(d);
            return (
              <Pressable
                key={d}
                onPress={() => setDifficulty(d)}
                style={[
                  styles.diffTile,
                  {
                    backgroundColor: selected ? c : colors.surface,
                    borderColor: selected ? c : colors.gridLine,
                  },
                ]}
              >
                <Text
                  style={{
                    color: selected ? '#fff' : colors.ink,
                    fontSize: 22,
                    fontWeight: '800',
                  }}
                >
                  {t.difficultyLabel(d)}
                </Text>
                <Text
                  style={{
                    color: selected ? '#f0f0f0' : colors.inkSoft,
                    marginTop: 4,
                    fontSize: 15,
                  }}
                >
                  {t.difficultyHint(d)}
                </Text>
              </Pressable>
            );
          })}

          <Pressable
            onPress={onStart}
            disabled={starting || isGenerating}
            style={[styles.startBtn, { backgroundColor: ink }]}
          >
            {starting || isGenerating ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.startText}>{t.startPuzzle}</Text>
            )}
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  pad: { padding: 16, paddingBottom: 40 },
  topBar: { marginBottom: 8 },
  back: { fontWeight: '800', fontSize: 17 },
  frame: {
    borderWidth: 2,
    borderRadius: 4,
    padding: 14,
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 1,
    textAlign: 'center',
    marginBottom: 14,
  },
  section: { fontSize: 17, fontWeight: '800', marginBottom: 10, marginTop: 4 },
  row: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  modeCard: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    borderWidth: 2,
  },
  modeTitle: { fontSize: 20, fontWeight: '800', marginBottom: 4 },
  diffTile: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 2,
    marginBottom: 10,
  },
  startBtn: {
    height: 56,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  startText: { color: '#fff', fontSize: 20, fontWeight: '800' },
});
