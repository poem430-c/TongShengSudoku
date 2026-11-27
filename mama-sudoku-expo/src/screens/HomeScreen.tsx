import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PizzaProgressView } from '../components/PizzaProgressView';
import { pickWarmTagline } from '../i18n/strings';
import { useApp } from '../state/AppContext';
import type { RootStackParamList } from '../navigation/types';
import { dateKey } from '../utils/dateKey';
import { calendarLabels } from '../utils/dateLabels';
import { isRedCalendarDay } from '../utils/holidays';

export function HomeScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { height: winH } = useWindowDimensions();
  const {
    colors,
    t,
    language,
    setLanguage,
    darkMode,
    setDarkMode,
    adsRemoved,
    setAdsRemoved,
    favorites,
    wins,
    totalWins,
    pizza,
    winDates,
    preferredMode,
    preferredDifficulty,
    startNewGame,
    isGenerating,
  } = useApp();

  const [starting, setStarting] = useState(false);
  const [tagline, setTagline] = useState(() => pickWarmTagline(language));
  const [fortuneSize, setFortuneSize] = useState(120);

  /**
   * Layout: ~5/8 calendar · ~3/8 fortune+merit.
   * With ads: tighter merit chrome; without: roomier type.
   * Line gaps in both modes flex to fill leftover height (ads band is shorter → smaller gaps).
   */
  const compact = !adsRemoved;
  const meritTight = compact;
  /** Ads-off only: small clear under last row; keep modest so 12×12 stays inside the box. */
  const meritLinesPadBottom = meritTight ? 2 : 8;
  const meritMidRuleGap = meritTight ? 2 : 6;
  const dayFont = compact
    ? Math.round(Math.min(96, Math.max(72, winH * 0.11)))
    : 96;
  const dayLine = compact ? Math.round(dayFont * 1.08) : 104;

  const today = useMemo(() => new Date(), []);
  const cal = useMemo(() => calendarLabels(language, today), [language, today]);
  const isRedDay = useMemo(() => isRedCalendarDay(today), [today]);
  const ink = isRedDay ? colors.calendarInkRed : colors.calendarInk;
  const paper = colors.calendarPaper;
  /** Home CTA: only after finishing a puzzle today (not just opening). */
  const playedToday = (winDates[dateKey(today)] ?? 0) > 0;

  useFocusEffect(
    useCallback(() => {
      setTagline((prev) => pickWarmTagline(language, prev));
    }, [language]),
  );

  const onPlayToday = async () => {
    setStarting(true);
    try {
      // Navigate first so Game can show the 3×3 number loading animation.
      nav.navigate('Game');
      await startNewGame(preferredMode, preferredDifficulty);
    } finally {
      setStarting(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.bg }]}
      edges={adsRemoved ? undefined : ['top', 'left', 'right']}
    >
      <View style={[styles.root, compact && styles.rootCompact]}>
        <View style={[styles.topBar, compact && styles.topBarCompact]}>
          <View style={styles.langRow}>
            {(['en', 'zh-Hant'] as const).map((code) => (
              <Pressable
                key={code}
                onPress={() => setLanguage(code)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: language === code ? ink : colors.surface,
                    borderColor: ink,
                  },
                ]}
              >
                <Text
                  style={{
                    color: language === code ? '#fff' : colors.ink,
                    fontWeight: '700',
                    fontSize: 15,
                  }}
                  maxFontSizeMultiplier={1.2}
                >
                  {code === 'en' ? 'EN' : '繁'}
                </Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.rightActions}>
            <Pressable
              onPress={() => setDarkMode(!darkMode)}
              style={[styles.chip, { backgroundColor: colors.surface, borderColor: ink }]}
            >
              <Text
                style={{ color: colors.ink, fontWeight: '700', fontSize: 15 }}
                maxFontSizeMultiplier={1.2}
              >
                {darkMode ? t.themeLight : t.themeDark}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => nav.navigate('Favorites')}
              style={[styles.starBtn, { borderColor: ink, backgroundColor: colors.surface }]}
              hitSlop={6}
            >
              <Text style={{ fontSize: 22, color: ink }} maxFontSizeMultiplier={1.2}>
                {favorites.length > 0 ? '★' : '☆'}
              </Text>
            </Pressable>
          </View>
        </View>

        <View
          style={[
            styles.calPage,
            styles.calPageFlex,
            compact && styles.calPageFlexWithAd,
            compact && styles.calPageCompact,
            { backgroundColor: paper, borderColor: ink },
          ]}
        >
          {/* RN dashed borders often invisible — fine tear-off dashes */}
          <View style={[styles.calPerforation, compact && styles.calPerforationCompact]}>
            {Array.from({ length: 48 }, (_, i) => (
              <View
                key={i}
                style={[styles.calDash, { backgroundColor: ink }]}
              />
            ))}
          </View>

          <Text
            style={[styles.appNameSmall, compact && styles.appNameSmallCompact, { color: ink }]}
            // Expo Go / dev only — restore banner for layout testing; gone in production builds
            onLongPress={__DEV__ ? () => setAdsRemoved(false) : undefined}
            maxFontSizeMultiplier={1.15}
          >
            {t.appName}
          </Text>

          <View style={styles.calHeader}>
            <Text style={[styles.calYear, { color: ink }]} maxFontSizeMultiplier={1.15}>
              {cal.year}
            </Text>
            <Text style={[styles.calMonthEn, { color: ink }]} maxFontSizeMultiplier={1.15}>
              {cal.monthEn}
            </Text>
            <Text style={[styles.calMonthZh, { color: ink }]} maxFontSizeMultiplier={1.15}>
              {cal.monthZh}
            </Text>
          </View>

          <Pressable
            onPress={() => nav.navigate('MonthCalendar')}
            style={styles.calDayPress}
          >
            <View style={styles.calDayRow}>
              {/* Tear-off day is layout-fixed — Dynamic Type must not inflate it. */}
              <Text
                style={[styles.calSideVert, { color: ink }]}
                allowFontScaling={false}
              >
                {cal.monthZh.split('').join('\n')}
              </Text>
              <Text
                style={[
                  styles.calDayHuge,
                  { color: ink, fontSize: dayFont, lineHeight: dayLine },
                ]}
                allowFontScaling={false}
              >
                {cal.day}
              </Text>
              <Text
                style={[styles.calSideVert, { color: ink }]}
                allowFontScaling={false}
              >
                {cal.weekZh.split('').join('\n')}
              </Text>
            </View>
          </Pressable>

          <View
            style={[
              styles.calWeekBar,
              compact && styles.calWeekBarCompact,
              { borderColor: ink },
            ]}
          >
            <Text style={[styles.calWeekText, { color: ink }]} maxFontSizeMultiplier={1.15}>
              {cal.weekEn} · {cal.weekZh}
            </Text>
          </View>

          <View
            style={[
              styles.calNoteBox,
              compact && styles.calNoteBoxCompact,
              { borderColor: ink },
            ]}
          >
            <Text style={[styles.calNoteLabel, { color: ink }]} maxFontSizeMultiplier={1.2}>
              {t.calendarNote}
            </Text>
            <Text
              style={[styles.calNoteBody, { color: colors.ink }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.72}
              maxFontSizeMultiplier={1.2}
            >
              {tagline}
            </Text>
          </View>

          <Pressable
            onPress={onPlayToday}
            disabled={playedToday || starting || isGenerating}
            style={[
              playedToday ? styles.secondaryBtn : styles.primaryBtn,
              compact && styles.btnCompact,
              playedToday
                ? {
                    borderColor: colors.gridLine,
                    backgroundColor: 'transparent',
                    opacity: 0.55,
                  }
                : { backgroundColor: ink },
            ]}
          >
            {starting || isGenerating ? (
              <ActivityIndicator color={playedToday ? ink : '#fff'} />
            ) : (
              <Text
                style={[
                  playedToday ? styles.secondaryBtnText : styles.primaryBtnText,
                  { color: playedToday ? colors.inkSoft : '#fff' },
                ]}
                maxFontSizeMultiplier={1.25}
              >
                {playedToday ? t.playTodayDone : t.playToday}
              </Text>
            )}
          </Pressable>

          <Pressable
            onPress={() => nav.navigate('CasualPlay')}
            style={[
              playedToday ? styles.primaryBtn : styles.secondaryBtn,
              compact && styles.btnCompact,
              compact && styles.btnLastCompact,
              playedToday
                ? { backgroundColor: ink }
                : { borderColor: ink, backgroundColor: 'transparent' },
            ]}
          >
            <Text
              style={[
                playedToday ? styles.primaryBtnText : styles.secondaryBtnText,
                { color: playedToday ? '#fff' : ink },
              ]}
              maxFontSizeMultiplier={1.25}
            >
              {t.casualPlay}
            </Text>
            {playedToday ? (
              <Text
                style={[styles.casualHint, { color: 'rgba(255,255,255,0.85)' }]}
                maxFontSizeMultiplier={1.25}
              >
                {t.casualPlayHint}
              </Text>
            ) : null}
          </Pressable>
          {/* Extra air under Casual Play before fortune/merit */}
          <View style={styles.calBottomSpacer} />
        </View>

        <View style={styles.almanacRow}>
          {/* 開運：大格；標題同功業對齊，emoji 只喺下面區域長大 */}
          <View style={[styles.fortuneBox, { borderColor: ink, backgroundColor: paper }]}>
            <View style={[styles.sectionSeal, styles.sectionSealRoomy, { borderColor: ink }]}>
              <Text
                style={[styles.sectionSealTextRoomy, { color: ink }]}
                maxFontSizeMultiplier={1.2}
              >
                {t.pizza}
              </Text>
            </View>
            <View
              style={styles.fortuneStage}
              onLayout={(e) => {
                const { width, height } = e.nativeEvent.layout;
                // 留少少俾 % 字，唔好蓋住上面「開運」
                const side = Math.floor(Math.min(width, height - 22));
                if (side >= 48 && Math.abs(side - fortuneSize) > 2) {
                  setFortuneSize(side);
                }
              }}
            >
              <PizzaProgressView
                pixels={pizza.pixels}
                completed={pizza.completed}
                rewardId={pizza.rewardId}
                size={fortuneSize}
                compact
                captionColor={colors.inkSoft}
                coverColor={colors.fortuneMash}
              />
            </View>
          </View>

          {/* 功業：固定字級（唔跟系統大字），有廣告時行距收緊；文字／數字必須入格 */}
          <View
            style={[
              styles.meritBox,
              meritTight ? styles.meritBoxTight : styles.meritBoxRoomy,
              { borderColor: ink, backgroundColor: paper },
            ]}
          >
            <View
              style={[
                styles.sectionSeal,
                meritTight ? styles.sectionSealTight : styles.sectionSealRoomy,
                { borderColor: ink },
              ]}
            >
              <Text
                style={[
                  meritTight ? styles.sectionSealTextTight : styles.sectionSealTextRoomy,
                  { color: ink },
                ]}
                allowFontScaling={false}
              >
                {t.wins}
              </Text>
            </View>

            <Text
              style={[
                meritTight ? styles.meritTotalLabelTight : styles.meritTotalLabelRoomy,
                { color: colors.inkSoft },
              ]}
              allowFontScaling={false}
            >
              {t.total}
            </Text>
            <Text
              style={[
                meritTight ? styles.meritTotalNumTight : styles.meritTotalNumRoomy,
                { color: ink },
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.4}
              allowFontScaling={false}
            >
              {totalWins}
            </Text>

            <View
              style={[
                meritTight ? styles.meritDividerTight : styles.meritDividerRoomy,
                { backgroundColor: ink },
              ]}
            />

            {/* Equal flex sections stay inside the box; pad under lines clears「困難」from the mid rule (ads-off). */}
            <View style={styles.meritStretch}>
              <View style={styles.meritSection}>
                <Text
                  style={[
                    meritTight ? styles.meritBoardTight : styles.meritBoardRoomy,
                    { color: ink },
                  ]}
                  allowFontScaling={false}
                >
                  9×9
                </Text>
                <View
                  style={[
                    styles.meritLines,
                    { paddingBottom: meritLinesPadBottom },
                  ]}
                >
                  {(
                    [
                      ['easy', wins.classic9.easy],
                      ['medium', wins.classic9.medium],
                      ['hard', wins.classic9.hard],
                    ] as const
                  ).map(([d, n]) => (
                    <View
                      key={`9-${d}`}
                      style={meritTight ? styles.meritLineTight : styles.meritLineRoomy}
                    >
                      <Text
                        style={[
                          meritTight ? styles.meritDiffTight : styles.meritDiffRoomy,
                          { color: colors.inkSoft },
                        ]}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.7}
                        allowFontScaling={false}
                      >
                        {t.difficultyLabel(d)}
                      </Text>
                      <Text
                        style={[
                          meritTight ? styles.meritCountTight : styles.meritCountRoomy,
                          { color: colors.ink },
                        ]}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.4}
                        allowFontScaling={false}
                      >
                        {n}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>

              <View
                style={[
                  meritTight ? styles.meritDividerTight : styles.meritDividerRoomy,
                  {
                    backgroundColor: ink,
                    marginTop: meritMidRuleGap,
                    marginBottom: meritMidRuleGap,
                    flexShrink: 0,
                  },
                ]}
              />

              <View style={styles.meritSection}>
                <Text
                  style={[
                    meritTight ? styles.meritBoardTight : styles.meritBoardRoomy,
                    { color: ink },
                  ]}
                  allowFontScaling={false}
                >
                  12×12
                </Text>
                <View
                  style={[
                    styles.meritLines,
                    { paddingBottom: meritLinesPadBottom },
                  ]}
                >
                  {(
                    [
                      ['easy', wins.large12.easy],
                      ['medium', wins.large12.medium],
                      ['hard', wins.large12.hard],
                    ] as const
                  ).map(([d, n]) => (
                    <View
                      key={`12-${d}`}
                      style={meritTight ? styles.meritLineTight : styles.meritLineRoomy}
                    >
                      <Text
                        style={[
                          meritTight ? styles.meritDiffTight : styles.meritDiffRoomy,
                          { color: colors.inkSoft },
                        ]}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.7}
                        allowFontScaling={false}
                      >
                        {t.difficultyLabel(d)}
                      </Text>
                      <Text
                        style={[
                          meritTight ? styles.meritCountTight : styles.meritCountRoomy,
                          { color: colors.ink },
                        ]}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.4}
                        allowFontScaling={false}
                      >
                        {n}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  root: { flex: 1, padding: 16, paddingBottom: 10, minHeight: 0, overflow: 'hidden' },
  rootCompact: { paddingBottom: 6 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    flexShrink: 0,
  },
  topBarCompact: { marginBottom: 4 },
  langRow: { flexDirection: 'row', gap: 8 },
  rightActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  starBtn: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calPage: {
    borderWidth: 2,
    borderRadius: 4,
    padding: 16,
    marginTop: 10,
    marginBottom: 10,
    overflow: 'hidden',
  },
  /** ~5/8 — spread blocks like original; leaves room under Casual Play. */
  calPageFlex: {
    flex: 5,
    minHeight: 0,
    justifyContent: 'space-between',
  },
  /** With ads: steal ~15px into the date box; merit band keeps flex 3. */
  calPageFlexWithAd: {
    flexGrow: 5,
    flexShrink: 1,
    flexBasis: 15,
  },
  calPageCompact: {
    padding: 14,
    marginTop: 6,
    marginBottom: 8,
  },
  calPerforation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    height: 1,
    opacity: 0.5,
    flexShrink: 0,
  },
  calPerforationCompact: { marginBottom: 8 },
  calDash: {
    width: 3,
    height: 1,
    borderRadius: 0.5,
  },

  appNameSmall: {
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 8,
    flexShrink: 0,
  },
  appNameSmallCompact: { marginBottom: 6 },

  calHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 4,
    flexShrink: 0,
  },
  calYear: { fontSize: 16, fontWeight: '800' },
  calMonthEn: { fontSize: 14, fontWeight: '800', letterSpacing: 1 },
  calMonthZh: { fontSize: 16, fontWeight: '800' },
  /** Day tear-off grows in the middle (original breathing room). */
  calDayPress: {
    flex: 1,
    minHeight: 0,
    justifyContent: 'center',
  },
  calDayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  calDayHuge: {
    fontSize: 96,
    fontWeight: '900',
    lineHeight: 104,
    textAlign: 'center',
    flex: 1,
  },
  calSideVert: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 18,
    width: 22,
  },
  calWeekBar: {
    borderTopWidth: 1.5,
    borderBottomWidth: 1.5,
    paddingVertical: 8,
    marginTop: 4,
    marginBottom: 12,
    alignItems: 'center',
    flexShrink: 0,
  },
  calWeekBarCompact: {
    paddingVertical: 6,
    marginBottom: 8,
  },
  calWeekText: { fontSize: 15, fontWeight: '800', letterSpacing: 0.5 },
  calNoteBox: {
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    flexShrink: 0,
  },
  calNoteBoxCompact: {
    paddingVertical: 8,
    marginBottom: 8,
  },
  calNoteLabel: { fontSize: 20, fontWeight: '900' },
  calNoteBody: { flex: 1, fontSize: 15, lineHeight: 20, fontWeight: '600' },
  primaryBtn: {
    minHeight: 52,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    paddingVertical: 10,
    flexShrink: 0,
  },
  primaryBtnText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  secondaryBtn: {
    minHeight: 48,
    borderWidth: 2,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    marginBottom: 10,
    flexShrink: 0,
  },
  btnCompact: {
    minHeight: 46,
    marginBottom: 8,
    paddingVertical: 8,
  },
  btnLastCompact: { marginBottom: 0 },
  secondaryBtnText: { fontSize: 16, fontWeight: '800' },
  casualHint: { marginTop: 2, fontSize: 12, fontWeight: '700' },
  calBottomSpacer: {
    height: 10,
    flexShrink: 0,
  },
  /** ~3/8 — fortune + full merit (9×9 + 12×12); stays above the ad. */
  almanacRow: {
    flex: 3,
    flexGrow: 3,
    flexShrink: 1,
    flexBasis: 0,
    flexDirection: 'row',
    gap: 8,
    minHeight: 0,
    overflow: 'hidden',
  },
  fortuneBox: {
    flex: 1,
    borderWidth: 2,
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 6,
    minWidth: 0,
    minHeight: 0,
    overflow: 'hidden',
  },
  sectionSeal: {
    alignSelf: 'center',
    borderWidth: 2,
  },
  sectionSealTight: {
    paddingHorizontal: 10,
    paddingVertical: 1,
    marginBottom: 3,
  },
  sectionSealRoomy: {
    paddingHorizontal: 12,
    paddingVertical: 2,
    marginBottom: 6,
  },
  sectionSealTextTight: {
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 3,
  },
  sectionSealTextRoomy: {
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 3,
  },
  fortuneStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 0,
    overflow: 'hidden',
  },
  /** Fixed chrome width — Dynamic Type off so Easy/Medium/Hard stay inside. */
  meritBox: {
    width: 108,
    borderWidth: 2,
    borderRadius: 4,
    alignItems: 'stretch',
    overflow: 'hidden',
    minHeight: 0,
  },
  meritBoxTight: {
    paddingHorizontal: 5,
    paddingTop: 4,
    paddingBottom: 3,
  },
  meritBoxRoomy: {
    paddingHorizontal: 7,
    paddingTop: 6,
    paddingBottom: 6,
  },
  /** Two equal bands — always fit inside the merit box. */
  meritStretch: {
    flex: 1,
    minHeight: 0,
  },
  meritSection: {
    flex: 1,
    minHeight: 0,
    justifyContent: 'center',
  },
  meritLines: {
    flex: 1,
    minHeight: 0,
    width: '100%',
    justifyContent: 'space-evenly',
  },
  meritTotalLabelTight: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 13,
  },
  meritTotalLabelRoomy: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  meritTotalNumTight: {
    width: '100%',
    fontSize: 24,
    fontWeight: '900',
    textAlign: 'center',
    lineHeight: 26,
    marginBottom: 0,
  },
  meritTotalNumRoomy: {
    width: '100%',
    fontSize: 24,
    fontWeight: '900',
    textAlign: 'center',
    lineHeight: 26,
    marginBottom: 0,
  },
  meritDividerTight: {
    height: 1,
    opacity: 0.55,
    marginVertical: 0,
  },
  meritDividerRoomy: {
    height: 1.5,
    opacity: 0.55,
    marginVertical: 0,
  },
  meritBoardTight: {
    fontSize: 13,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 1,
    letterSpacing: 0.5,
    lineHeight: 15,
  },
  meritBoardRoomy: {
    fontSize: 13,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 2,
    letterSpacing: 0.5,
    lineHeight: 15,
  },
  meritLineTight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 0,
    minHeight: 15,
    width: '100%',
  },
  meritLineRoomy: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 0,
    minHeight: 16,
    width: '100%',
  },
  meritDiffTight: {
    flex: 1,
    minWidth: 0,
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 13,
  },
  meritDiffRoomy: {
    flex: 1,
    minWidth: 0,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 14,
  },
  /** Fixed count column so label can shrink; never spills the box. */
  meritCountTight: {
    width: 28,
    flexGrow: 0,
    flexShrink: 0,
    fontSize: 13,
    fontWeight: '900',
    textAlign: 'right',
    lineHeight: 14,
  },
  meritCountRoomy: {
    width: 30,
    flexGrow: 0,
    flexShrink: 0,
    fontSize: 14,
    fontWeight: '900',
    textAlign: 'right',
    lineHeight: 15,
  },
});





