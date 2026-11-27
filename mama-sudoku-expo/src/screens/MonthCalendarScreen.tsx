import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HandDrawnCircle } from '../components/HandDrawnCircle';
import { OutlineClock } from '../components/OutlineClock';
import { OutlineMedal } from '../components/OutlineMedal';
import type { Difficulty, SudokuMode } from '../config/gameConfig';
import { MODE_META } from '../config/gameConfig';
import { useApp } from '../state/AppContext';
import type { RootStackParamList } from '../navigation/types';
import { daysInMonth, firstWeekdaySunday } from '../utils/dateKey';
import { calendarLabels } from '../utils/dateLabels';
import { isRedCalendarDay } from '../utils/holidays';

const WEEK_HEADERS = ['日', '一', '二', '三', '四', '五', '六'];

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function MonthCalendarScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    colors,
    t,
    language,
    winDates,
    playedDates,
    recordDates,
    bestTimes,
    bestScores,
    adsRemoved,
  } = useApp();

  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());

  const inkGreen = colors.calendarInk;
  const inkRed = colors.calendarInkRed;
  const paper = colors.calendarPaper;
  const todayInk = isRedCalendarDay() ? inkRed : inkGreen;

  const labelDate = useMemo(() => new Date(year, month, 1), [year, month]);
  const cal = calendarLabels(language, labelDate);
  const dim = daysInMonth(year, month);
  const startPad = firstWeekdaySunday(year, month);
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}-`;

  const cells = useMemo(() => {
    const list: ({ day: number; key: string } | null)[] = [];
    for (let i = 0; i < startPad; i++) list.push(null);
    for (let d = 1; d <= dim; d++) {
      const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      list.push({ day: d, key });
    }
    while (list.length % 7 !== 0) list.push(null);
    return list;
  }, [year, month, dim, startPad]);

  const playedDaysThisMonth = useMemo(
    () => playedDates.filter((k) => k.startsWith(monthPrefix)).length,
    [playedDates, monthPrefix],
  );

  const winDaysThisMonth = useMemo(
    () =>
      Object.keys(winDates).filter((k) => k.startsWith(monthPrefix) && (winDates[k] ?? 0) > 0)
        .length,
    [winDates, monthPrefix],
  );

  const shiftMonth = (delta: number) => {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.bg }]}
      edges={adsRemoved ? undefined : ['top', 'left', 'right']}
    >
      <View style={styles.pad}>
        <Pressable onPress={() => nav.goBack()} hitSlop={8} style={styles.backRow}>
          <Text style={[styles.back, { color: todayInk }]}>{t.back}</Text>
        </Pressable>
        <Text style={[styles.topTitle, { color: inkGreen }]}>{t.monthRecord}</Text>

        <View style={[styles.sheetOuter, { borderColor: inkGreen, backgroundColor: paper }]}>
          <View style={[styles.sheetInner, { borderColor: inkGreen }]}>
            <View style={[styles.countBanner, { borderColor: inkGreen }]}>
              <View style={styles.countBlock}>
                <Text style={[styles.countLabel, { color: inkGreen }]}>{t.playedDaysLabel}</Text>
                <View style={styles.countNumRow}>
                  <Text style={[styles.countNum, { color: inkGreen }]}>{playedDaysThisMonth}</Text>
                  <Text style={[styles.countUnit, { color: inkGreen }]}>{t.daysUnit}</Text>
                </View>
              </View>

              <View style={[styles.countDivider, { backgroundColor: inkGreen }]} />

              <View style={styles.countBlock}>
                <Text style={[styles.countLabel, { color: colors.inkSoft }]}>
                  {t.monthDaysLabel}
                </Text>
                <View style={styles.countNumRow}>
                  <Text style={[styles.countNumSmall, { color: colors.ink }]}>{dim}</Text>
                  <Text style={[styles.countUnit, { color: colors.inkSoft }]}>{t.daysUnit}</Text>
                </View>
              </View>

              <View style={[styles.countDivider, { backgroundColor: inkGreen }]} />

              <View style={styles.countBlock}>
                <Text style={[styles.countLabel, { color: inkGreen }]}>{t.wins}</Text>
                <View style={styles.countNumRow}>
                  <Text style={[styles.countNumSmall, { color: inkGreen }]}>
                    {winDaysThisMonth}
                  </Text>
                  <Text style={[styles.countUnit, { color: inkGreen }]}>{t.daysUnit}</Text>
                </View>
              </View>
            </View>

            <View style={[styles.banner, { borderColor: inkGreen }]}>
              <Pressable onPress={() => shiftMonth(-1)} hitSlop={10} style={styles.navHit}>
                <Text style={[styles.navArrow, { color: inkGreen }]}>‹</Text>
              </Pressable>

              <View style={styles.bannerCenter}>
                <Text style={[styles.yearLine, { color: inkGreen }]}>
                  {cal.year}
                  {language === 'zh-Hant' ? '年' : ''}
                </Text>
                <Text style={[styles.monthHero, { color: inkGreen }]}>{cal.monthZh}</Text>
                {language !== 'zh-Hant' ? (
                  <Text style={[styles.monthEnSub, { color: colors.inkSoft }]}>{cal.monthEn}</Text>
                ) : null}
              </View>

              <Pressable onPress={() => shiftMonth(1)} hitSlop={10} style={styles.navHit}>
                <Text style={[styles.navArrow, { color: inkGreen }]}>›</Text>
              </Pressable>
            </View>

            <View style={[styles.weekRow, { borderColor: inkGreen }]}>
              {WEEK_HEADERS.map((h, i) => (
                <View key={h} style={styles.weekHeadCell}>
                  <Text
                    style={[styles.weekHead, { color: i === 0 ? inkRed : inkGreen }]}
                  >
                    {h}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.grid}>
              {cells.map((cell, idx) => {
                if (!cell) {
                  return <View key={`e-${idx}`} style={styles.cellWrap} />;
                }
                const d = new Date(year, month, cell.day);
                const red = isRedCalendarDay(d);
                const dayInk = red ? inkRed : colors.ink;
                const wins = winDates[cell.key] ?? 0;
                const hasWin = wins > 0;
                const hasRecord = recordDates.includes(cell.key);
                const played = playedDates.includes(cell.key);
                const isToday = cell.key === todayKey;

                const ringColor = red ? inkRed : inkGreen;

                return (
                  <View key={cell.key} style={styles.cellWrap}>
                    <View
                      style={[
                        styles.dayBox,
                        // Today only: thin frame. Wins use 🏆 under the day — no fill square.
                        isToday && {
                          borderColor: ringColor,
                          borderWidth: 1.5,
                        },
                      ]}
                    >
                      <View style={[styles.dayNumWrap, hasWin && styles.dayNumWrapWithMark]}>
                        <Text
                          style={[styles.dayNum, { color: dayInk }, hasWin && styles.dayWon]}
                        >
                          {cell.day}
                        </Text>
                        {/* After the number so the stroke sits on top / around the digit. */}
                        {played ? (
                          <HandDrawnCircle color={ringColor} seed={cell.day} size={30} />
                        ) : null}
                        {/* Win count at top-right of circle — absolute, no calendar spacing change. */}
                        {wins > 1 ? (
                          <Text
                            pointerEvents="none"
                            style={[
                              styles.winCountBadge,
                              {
                                color: ringColor,
                                textShadowColor: colors.calendarPaper,
                                textShadowOffset: { width: 0, height: 0 },
                                textShadowRadius: 2,
                              },
                            ]}
                            numberOfLines={1}
                            adjustsFontSizeToFit
                            minimumFontScale={0.45}
                          >
                            {wins}
                          </Text>
                        ) : null}
                      </View>
                      {hasWin ? (
                        <View style={styles.winMarkRow} pointerEvents="none">
                          {/* Solo 🏆 or 🏆🚀: whole group centered under day. */}
                          <View
                            style={[
                              styles.winMarkGroup,
                              // Two emoji glyphs still read left-heavy; nudge pair right optically.
                              hasRecord && styles.winMarkGroupPair,
                            ]}
                          >
                            <View style={styles.winIconSlot}>
                              <Text style={styles.winMark}>🏆</Text>
                            </View>
                            {hasRecord ? (
                              <View style={[styles.winIconSlot, styles.winIconSlotSpaced]}>
                                <Text style={styles.winMark}>🚀</Text>
                              </View>
                            ) : null}
                          </View>
                        </View>
                      ) : null}
                    </View>
                  </View>
                );
              })}
            </View>

            <View style={[styles.legend, { borderColor: inkGreen }]}>
              <Text style={[styles.legendHint, { color: colors.inkSoft }]}>
                {t.playedMarkHint}
              </Text>
              <Text style={[styles.legendHint, { color: colors.inkSoft }]}>
                {t.winIconHint}
              </Text>
              <Text style={[styles.legendHint, { color: colors.inkSoft }]}>
                {t.recordRocketHint}
              </Text>
            </View>
          </View>
        </View>

        <View
          style={[
            styles.sheetOuter,
            styles.bestSheet,
            { borderColor: inkGreen, backgroundColor: paper },
          ]}
        >
          <View style={[styles.sheetInner, { borderColor: inkGreen }]}>
            <View style={[styles.bestTitleBlock, { borderColor: inkGreen }]}>
              <Text style={[styles.bestTitle, { color: inkGreen }]}>{t.fastestTimes}</Text>
              <View style={styles.bestLegendRow}>
                <OutlineClock color={colors.inkSoft} size={12} />
                <Text style={[styles.bestLegendItem, { color: colors.inkSoft }]}>
                  {t.bestTimeShort}
                </Text>
                <OutlineMedal color={colors.inkSoft} size={12} />
                <Text style={[styles.bestLegendItem, { color: colors.inkSoft }]}>
                  {t.bestScoreShort}
                </Text>
              </View>
            </View>
            <View style={styles.bestColumns}>
              {(['classic9', 'large12'] as SudokuMode[]).map((mode) => (
                <View key={mode} style={styles.bestCol}>
                  <Text style={[styles.bestColHead, { color: inkGreen }]}>
                    {MODE_META[mode].label}
                  </Text>
                  {(['easy', 'medium', 'hard'] as Difficulty[]).map((difficulty) => {
                    const sec = bestTimes[mode][difficulty];
                    const high = bestScores[mode][difficulty];
                    return (
                      <View key={difficulty} style={styles.bestRow}>
                        <Text style={[styles.bestLabel, { color: colors.ink }]}>
                          {t.difficultyLabel(difficulty)}
                        </Text>
                        <View style={styles.bestStats}>
                          <View style={styles.bestStat}>
                            <OutlineClock color={inkGreen} size={12} />
                            <Text style={[styles.bestStatValue, { color: inkGreen }]}>
                              {sec == null ? t.noBestYet : formatTime(sec)}
                            </Text>
                          </View>
                          <View style={styles.bestStat}>
                            <OutlineMedal color={inkGreen} size={12} />
                            <Text style={[styles.bestStatValue, { color: inkGreen }]}>
                              {high == null ? t.noBestYet : String(high)}
                            </Text>
                          </View>
                        </View>
                      </View>
                    );
                  })}
                </View>
              ))}
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  pad: {
    flex: 1,
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 12,
    justifyContent: 'center',
  },
  backRow: {
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  back: { fontWeight: '800', fontSize: 17 },
  topTitle: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 1,
    textAlign: 'center',
    marginBottom: 12,
  },
  sheetOuter: {
    borderWidth: 2,
    borderRadius: 2,
    padding: 5,
  },
  bestSheet: {
    marginTop: 12,
  },
  sheetInner: {
    borderWidth: 1,
    paddingBottom: 8,
  },
  countBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    borderBottomWidth: 1.5,
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  countBlock: { alignItems: 'center', flex: 1 },
  countLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 1,
  },
  countNumRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
  },
  countNum: {
    fontSize: 30,
    fontWeight: '900',
    lineHeight: 34,
  },
  countNumSmall: {
    fontSize: 24,
    fontWeight: '900',
    lineHeight: 28,
  },
  countUnit: {
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 3,
  },
  countDivider: {
    width: 1.5,
    height: 36,
    opacity: 0.45,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1.5,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  navHit: { paddingHorizontal: 10, paddingVertical: 4 },
  navArrow: { fontSize: 30, fontWeight: '300' },
  bannerCenter: { alignItems: 'center', flex: 1 },
  yearLine: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 1,
  },
  monthHero: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 5,
    lineHeight: 32,
  },
  monthEnSub: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    marginTop: 1,
  },
  weekRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingVertical: 6,
    marginHorizontal: 6,
  },
  weekHeadCell: { flex: 1, alignItems: 'center' },
  weekHead: {
    fontWeight: '900',
    fontSize: 14,
    letterSpacing: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 4,
    paddingTop: 4,
  },
  cellWrap: {
    width: `${100 / 7}%` as unknown as number,
    aspectRatio: 1,
    padding: 2,
  },
  dayBox: {
    flex: 1,
    width: '100%',
    borderRadius: 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0,
    borderColor: 'transparent',
    paddingVertical: 2,
    overflow: 'visible',
  },
  dayNumWrap: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'visible',
  },
  /** Nudge number up a bit so absolute icons sit clearly under it. */
  dayNumWrapWithMark: {
    marginBottom: 10,
  },
  dayNum: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 20,
    textAlign: 'center',
  },
  dayWon: { fontWeight: '900' },
  /** Full-width bar; centers the icon group under the day number. */
  winMarkRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  /** Width = only the icons present (1 or 2); that whole block is centered. */
  winMarkGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  /** Soft optical nudge when 🏆🚀 both show (emoji metrics read slightly left). */
  winMarkGroupPair: {
    transform: [{ translateX: 0.5 }],
  },
  winIconSlot: {
    width: 12,
    height: 12,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  /** Small gap before rocket; group still centers as one unit. */
  winIconSlotSpaced: {
    marginLeft: 2,
  },
  winMark: {
    fontSize: 10,
    lineHeight: 12,
    width: 12,
    textAlign: 'center',
  },
  /**
   * Left edge = same spot as a single digit (circle top-right).
   * Longer counts (128) grow to the RIGHT from that start; shrink to fit width.
   */
  winCountBadge: {
    position: 'absolute',
    top: -2,
    left: 20,
    zIndex: 3,
    width: 24,
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
    textAlign: 'left',
  },
  legend: {
    borderTopWidth: 1.5,
    marginTop: 6,
    marginHorizontal: 8,
    paddingTop: 6,
    gap: 2,
  },
  legendHint: { fontSize: 11, fontWeight: '600' },
  bestTitleBlock: {
    borderBottomWidth: 1.5,
    paddingVertical: 8,
    alignItems: 'center',
    gap: 3,
  },
  bestTitle: {
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 2,
    textAlign: 'center',
  },
  bestLegendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  bestLegendItem: {
    fontSize: 11,
    fontWeight: '700',
  },
  bestColumns: {
    flexDirection: 'row',
    paddingHorizontal: 6,
    paddingTop: 6,
    gap: 6,
  },
  bestCol: {
    flex: 1,
    paddingHorizontal: 4,
  },
  bestColHead: {
    fontSize: 15,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 6,
    letterSpacing: 1,
  },
  bestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 5,
    gap: 4,
  },
  bestLabel: { fontSize: 12, fontWeight: '700', flexShrink: 0 },
  bestStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
  },
  bestStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  bestStatValue: {
    fontSize: 12,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
});
