import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { showWinInterstitial } from '../ads/adsService';
import { BouncePressable } from '../components/BouncePressable';
import { OutlineCheck } from '../components/OutlineCheck';
import { OutlineEraser } from '../components/OutlineEraser';
import { OutlineHighlightSame } from '../components/OutlineHighlightSame';
import { OutlineHint } from '../components/OutlineHint';
import { OutlineNotes } from '../components/OutlineNotes';
import { OutlineUndo } from '../components/OutlineUndo';
import { PizzaProgressView } from '../components/PizzaProgressView';
import { SudokuLoadingGrid } from '../components/SudokuLoadingGrid';
import { WinCelebration } from '../components/WinCelebration';
import { DEV_FILL_BOARD_LEAVE_ONE } from '../config/devTestFlags';
import { MODE_META } from '../config/gameConfig';
import { PIZZA_SLOTS } from '../config/pizzaProgress';
import { rewardById } from '../config/mysteryRewards';
import type { RootStackParamList } from '../navigation/types';
import { useApp } from '../state/AppContext';

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function GameScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { width, height } = useWindowDimensions();
  const {
    colors,
    t,
    language,
    board,
    mode,
    difficulty,
    selectedRow,
    selectedCol,
    highlightedNumber,
    notesMode,
    hasWon,
    isPaused,
    errorCount,
    score,
    elapsedSeconds,
    hintsRemaining,
    highlightSameNumbers,
    conflicts,
    wrongCells,
    isFavorite,
    canUndo,
    lastWinCount,
    pizza,
    seriousMode,
    setSeriousMode,
    adsRemoved,
    darkMode,
    selectCell,
    inputNumber,
    erase,
    undo,
    toggleNotes,
    togglePause,
    toggleFavorite,
    toggleHighlightSame,
    useHint,
    checkBoard,
    startNewGame,
    resetWinBanner,
    debugFillBoardLeaveOne,
  } = useApp();

  const shakeX = useRef(new Animated.Value(0)).current;
  const prevErrors = useRef(errorCount);
  const modalBgRef = useRef<React.ComponentRef<typeof View>>(null);
  const fortuneStageRef = useRef<React.ComponentRef<typeof View>>(null);
  const winAdStarted = useRef(false);
  const [boardAreaH, setBoardAreaH] = useState(0);
  /** Win sheet only after interstitial (or skip) — buttons not tappable during ad. */
  const [winUiReady, setWinUiReady] = useState(false);
  const [fortuneStageFrame, setFortuneStageFrame] = useState<{
    x: number;
    y: number;
    w: number;
    h: number;
  } | null>(null);

  const measureFortuneStage = () => {
    modalBgRef.current?.measureInWindow((mx: number, my: number) => {
      fortuneStageRef.current?.measureInWindow(
        (x: number, y: number, w: number, h: number) => {
          if (w > 0 && h > 0) {
            setFortuneStageFrame({ x: x - mx, y: y - my, w, h });
          }
        },
      );
    });
  };

  useEffect(() => {
    if (!hasWon) {
      setFortuneStageFrame(null);
      setWinUiReady(false);
      winAdStarted.current = false;
      return;
    }
    if (winAdStarted.current) return;
    winAdStarted.current = true;
    let cancelled = false;
    (async () => {
      // Interstitial first (no RN Modal yet — avoids stuck veil); then win UI + buttons.
      await showWinInterstitial(adsRemoved);
      if (!cancelled) setWinUiReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [hasWon, adsRemoved]);

  useEffect(() => {
    if (!hasWon || !winUiReady) {
      if (!hasWon) setFortuneStageFrame(null);
      return;
    }
    const t0 = setTimeout(measureFortuneStage, 32);
    const t1 = setTimeout(measureFortuneStage, 160);
    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
    };
  }, [hasWon, winUiReady]);

  useEffect(() => {
    if (errorCount > prevErrors.current) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      shakeX.setValue(0);
      Animated.sequence([
        Animated.timing(shakeX, { toValue: 10, duration: 45, useNativeDriver: true }),
        Animated.timing(shakeX, { toValue: -10, duration: 45, useNativeDriver: true }),
        Animated.timing(shakeX, { toValue: 8, duration: 45, useNativeDriver: true }),
        Animated.timing(shakeX, { toValue: -8, duration: 45, useNativeDriver: true }),
        Animated.timing(shakeX, { toValue: 0, duration: 45, useNativeDriver: true }),
      ]).start();
    }
    prevErrors.current = errorCount;
  }, [errorCount, shakeX]);

  useEffect(() => {
    if (!hasWon) return;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const t1 = setTimeout(
      () => void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy),
      200,
    );
    const t2 = setTimeout(
      () => void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium),
      450,
    );
    const t3 = setTimeout(
      () => void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
      700,
    );
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [hasWon]);

  const size = board?.size ?? 9;
  const largeBoard = size > 9;
  /** Ads on → only tighten control gaps; board style/edges same for 9×9 and 12×12. */
  const tight = !adsRemoved;
  const showNumberRemainders = !seriousMode;

  /**
   * ~6px side inset (5–8). Fill board slot for a large square (pre-ad feel),
   * never larger than the measured slot (timer + errors/score stay uncovered).
   * Same for 9×9 and 12×12. Reserve room under grid for errors/score.
   */
  const sideInset = 6;
  const statsUnderBoard = 28;
  const widthBudget = Math.max(1, width - sideInset * 2);
  const gridBorder = 3;
  const classicFallback = Math.min(width - 32, height * 0.42, 380);
  const layoutOuter =
    boardAreaH > 0
      ? Math.max(80, boardAreaH - statsUnderBoard)
      : classicFallback;
  const maxOuter = Math.min(widthBudget, layoutOuter);
  const maxInner = Math.max(size, maxOuter - gridBorder * 2);
  const cellSize = Math.max(1, Math.floor(maxInner / size));
  const gridPx = cellSize * size;
  const gridOuter = gridPx + gridBorder * 2;

  const numbers = useMemo(
    () => Array.from({ length: size }, (_, i) => i + 1),
    [size],
  );

  /** How many of each digit still needed (each digit appears `size` times). */
  const remainingByNumber = useMemo(() => {
    const counts = Array.from({ length: size + 1 }, () => 0);
    if (!board) return counts;
    for (const row of board.cells) {
      for (const cell of row) {
        if (cell.value > 0) counts[cell.value] += 1;
      }
    }
    const remaining = Array.from({ length: size + 1 }, () => 0);
    for (let n = 1; n <= size; n++) {
      remaining[n] = Math.max(0, size - counts[n]);
    }
    return remaining;
  }, [board, size]);

  /**
   * Number pad — screen-relative for all phones.
   * - 12×12: narrow gaps (6 cols); ads-off still uses tall keys.
   * - 9×9 ads-off: roomy but capped by screen so it won’t spill (iPhone 17 etc.).
   */
  const padCols = largeBoard ? 6 : 5;
  let padSide: number;
  let padGap: number;
  if (largeBoard) {
    padSide = Math.max(6, Math.round(width * 0.016));
    padGap = Math.max(3, Math.round(width * 0.007));
  } else if (tight) {
    padSide = Math.max(8, Math.round(width * 0.03));
    padGap = Math.max(4, Math.round(width * 0.012));
  } else {
    // 9×9 ads-off: comfortable, but scale with width (not fixed 20/8).
    padSide = Math.max(10, Math.round(width * 0.035));
    padGap = Math.max(5, Math.round(width * 0.014));
  }
  let numW = Math.floor((width - padSide * 2 - padGap * (padCols - 1)) / padCols);
  if (numW < 34) {
    padGap = 3;
    padSide = Math.max(4, Math.round(width * 0.012));
    numW = Math.floor((width - padSide * 2 - padGap * (padCols - 1)) / padCols);
  }

  const preferNumH = showNumberRemainders ? 56 : 50;
  const numBtnH = tight
    ? showNumberRemainders
      ? 46
      : 42
    : largeBoard
      ? // 12×12 ads-off: full tall keys (gaps already narrow for 6 cols)
        preferNumH
      : // 9×9 ads-off: tall but screen-capped so pad+tools fit
        Math.round(Math.min(preferNumH, Math.max(50, height * 0.055)));

  /**
   * Ads-removed only: taller undo/erase/hint/notes/check/same (not number keys).
   * Height scales with screen; 12×12 stays a bit shorter to avoid bottom overflow.
   */
  const toolsRoomy = !tight;
  const toolMinH = tight
    ? 44
    : largeBoard
      ? Math.round(Math.min(52, Math.max(46, height * 0.05)))
      : Math.round(Math.min(56, Math.max(48, height * 0.055)));
  const toolIconSize = tight
    ? 24
    : Math.round(Math.min(30, Math.max(26, toolMinH * 0.52)));
  const toolPadV = tight ? 6 : Math.round(Math.min(12, Math.max(8, toolMinH * 0.18)));
  /** Modest row gap (ads-off) — keep off overflow. */
  const toolsRowGap = tight ? 4 : largeBoard ? 8 : 10;
  const toolsColGap = tight ? 4 : largeBoard ? 6 : 10;
  // Number-pad chrome only on tall 9×9 — do not grow number keys with tools.
  const numPadRoomy = !tight && !largeBoard && height >= 900;
  const numFont = Math.max(
    14,
    Math.min(numPadRoomy ? 20 : largeBoard ? 18 : 18, Math.floor(numBtnH * 0.38)),
  );
  /** Gap between tool row (hint/check/same) and number pad — both 9×9 & 12×12. */
  const toolsToPadGap = tight ? 8 : 12;

  const safeEdges = adsRemoved ? undefined : (['top', 'left', 'right'] as const);

  if (!board || !mode || !difficulty) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={safeEdges}>
        <View style={styles.preparingWrap}>
          <SudokuLoadingGrid
            ink={colors.calendarInk}
            line={colors.gridLine}
            accentSoft={colors.accentSoft}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={safeEdges}>
      {/* ≥3/5: nav + timer + puzzle + score */}
      <View style={styles.playBand}>
      <View style={styles.top}>
        <Pressable onPress={() => nav.goBack()} hitSlop={8}>
          <Text style={[styles.topBtn, { color: colors.accent }]}>{t.back}</Text>
        </Pressable>
        <Text style={{ color: colors.ink, fontWeight: '800' }}>
          {MODE_META[mode].label} · {t.difficultyLabel(difficulty)}
        </Text>
        <Pressable onPress={toggleFavorite} hitSlop={8}>
          <Text style={{ fontSize: 22, color: isFavorite ? colors.warm : colors.ink }}>
            {isFavorite ? '★' : '☆'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.infoBlock}>
        <View style={styles.infoRow}>
          <Text style={[styles.infoText, { color: colors.ink }]}>
            {t.time} {formatTime(elapsedSeconds)}
          </Text>
          <Pressable
            onPress={() => setSeriousMode(!seriousMode)}
            style={[
              styles.seriousChip,
              {
                // Flipped vs other tools: green = Focus off (helpers on);
                // outline + accent label = Focus on (serious).
                backgroundColor: seriousMode ? colors.surface : colors.accent,
                borderColor: colors.accent,
                borderWidth: seriousMode ? 2 : 1,
              },
            ]}
          >
            <Text
              style={{
                color: seriousMode ? colors.accent : '#fff',
                fontWeight: '800',
                fontSize: 13,
              }}
            >
              {seriousMode ? t.seriousModeOn : t.seriousMode}
            </Text>
          </Pressable>
          <Pressable onPress={togglePause} hitSlop={12} style={styles.pauseBtn}>
            <Text style={[styles.pauseIcon, { color: colors.accent }]}>
              {isPaused ? '▶' : '⏸'}
            </Text>
          </Pressable>
        </View>
      </View>

      <View
        style={styles.boardArea}
        onLayout={(e) => {
          const h = e.nativeEvent.layout.height;
          if (h > 0 && Math.abs(h - boardAreaH) > 1) setBoardAreaH(h);
        }}
      >
        <View style={styles.boardGroup}>
        <Animated.View
          style={[
            styles.grid,
            {
              width: gridOuter,
              height: gridOuter,
              borderWidth: gridBorder,
              borderColor: colors.gridBold,
              backgroundColor: colors.surface,
              transform: [{ translateX: shakeX }],
            },
          ]}
        >
          {/* Cells: no borders — absolute so layout never spills an extra column */}
          {board.cells.map((row, r) =>
            row.map((cell, c) => {
              const key = `${r},${c}`;
              const selected = selectedRow === r && selectedCol === c;
              const inLine =
                selectedRow != null &&
                selectedCol != null &&
                (selectedRow === r || selectedCol === c);
              const conflict = conflicts.has(key);
              const wrong = wrongCells.has(key);
              const same =
                highlightSameNumbers &&
                highlightedNumber != null &&
                cell.value === highlightedNumber &&
                cell.value !== 0;

              let bg = 'transparent';
              if (conflict || wrong) bg = colors.errorBg;
              else if (selected) bg = colors.selected;
              else if (same) bg = colors.sameNumber;
              else if (inLine) bg = colors.highlight;

              return (
                <BouncePressable
                  key={key}
                  onPress={() => selectCell(r, c)}
                  style={{
                    position: 'absolute',
                    left: c * cellSize,
                    top: r * cellSize,
                    width: cellSize,
                    height: cellSize,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: bg,
                  }}
                >
                  {cell.value !== 0 ? (
                    <Text
                      style={{
                        fontSize: size > 9 ? 14 : 20,
                        fontWeight: cell.isGiven ? '900' : '700',
                        color:
                          conflict || wrong
                            ? colors.error
                            : cell.isGiven
                              ? colors.given
                              : colors.user,
                      }}
                    >
                      {cell.value}
                    </Text>
                  ) : cell.notes.size > 0 ? (
                    <Text
                      style={{
                        fontSize: size > 9 ? 6 : 9,
                        color: colors.inkSoft,
                        textAlign: 'center',
                      }}
                    >
                      {/* 12×12 notes need a separator — 10/11/12 would glue as 101112 */}
                      {[...cell.notes]
                        .sort((a, b) => a - b)
                        .join(size > 9 ? '·' : '')}
                    </Text>
                  ) : null}
                </BouncePressable>
              );
            }),
          )}

          {/* Grid lines drawn at exact cell boundaries (like Flutter CustomPaint) */}
          {Array.from({ length: size - 1 }, (_, i) => {
            const n = i + 1;
            const thickV = n % board.boxCols === 0;
            const thickH = n % board.boxRows === 0;
            const vW = thickV ? 2.5 : 1;
            const hW = thickH ? 2.5 : 1;
            return (
              <React.Fragment key={`line-${n}`}>
                <View
                  pointerEvents="none"
                  style={{
                    position: 'absolute',
                    left: n * cellSize - vW / 2,
                    top: 0,
                    width: vW,
                    height: gridPx,
                    backgroundColor: thickV ? colors.gridBold : colors.gridLine,
                  }}
                />
                <View
                  pointerEvents="none"
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: n * cellSize - hW / 2,
                    width: gridPx,
                    height: hW,
                    backgroundColor: thickH ? colors.gridBold : colors.gridLine,
                  }}
                />
              </React.Fragment>
            );
          })}
        </Animated.View>
        <View style={[styles.infoRow, styles.statsRow, { width: gridOuter }]}>
          <Text style={[styles.infoText, { color: colors.ink }]}>
            {t.errors} {errorCount}
          </Text>
          <Text style={[styles.infoText, { color: colors.ink }]}>
            {t.score} {score}
          </Text>
        </View>
        </View>
      </View>
      </View>

      <View style={[styles.bottomBlock, tight && styles.bottomBlockTight]}>
        {__DEV__ && DEV_FILL_BOARD_LEAVE_ONE ? (
          <Pressable
            onPress={debugFillBoardLeaveOne}
            style={[styles.debugFillBtn, { borderColor: colors.warm }]}
          >
            <Text style={[styles.debugFillText, { color: colors.warm }]}>
              TEMP 填滿剩1格
            </Text>
          </Pressable>
        ) : null}
        <View
          style={[
            styles.tools,
            toolsRoomy ? styles.toolsRoomy : styles.toolsTight,
            { rowGap: toolsRowGap, columnGap: toolsColGap },
          ]}
        >
          <Tool
            iconNode={
              <OutlineUndo color={!canUndo ? colors.inkSoft : colors.ink} size={toolIconSize} />
            }
            label={t.undo}
            onPress={undo}
            disabled={!canUndo}
            colors={colors}
            roomy={toolsRoomy}
            minHeight={toolMinH}
            padV={toolPadV}
          />
          <Tool
            iconNode={<OutlineEraser color={colors.ink} size={toolIconSize} />}
            label={t.erase}
            onPress={erase}
            colors={colors}
            roomy={toolsRoomy}
            minHeight={toolMinH}
            padV={toolPadV}
          />
          <Tool
            iconNode={
              <OutlineNotes color={notesMode ? '#fff' : colors.ink} size={toolIconSize} />
            }
            label={notesMode ? t.notesOn : t.notes}
            onPress={toggleNotes}
            active={notesMode}
            colors={colors}
            roomy={toolsRoomy}
            minHeight={toolMinH}
            padV={toolPadV}
          />
          <Tool
            iconNode={
              <OutlineHint
                color={colors.ink}
                count={hintsRemaining}
                badgeBg={colors.surface}
                size={toolIconSize}
              />
            }
            label={t.hint}
            onPress={() => {
              if (!useHint()) Alert.alert('', t.noHints);
            }}
            colors={colors}
            roomy={toolsRoomy}
            minHeight={toolMinH}
            padV={toolPadV}
          />
          <Tool
            iconNode={<OutlineCheck color={colors.ink} size={toolIconSize} />}
            label={t.check}
            onPress={() => {
              const msg = checkBoard();
              if (!msg) return;
              Alert.alert(t.check, msg);
            }}
            colors={colors}
            roomy={toolsRoomy}
            minHeight={toolMinH}
            padV={toolPadV}
          />
          <Tool
            iconNode={
              <OutlineHighlightSame
                color={highlightSameNumbers ? '#fff' : colors.ink}
                highlight={
                  highlightSameNumbers ? 'rgba(255,255,255,0.28)' : colors.accentSoft
                }
                size={toolIconSize}
              />
            }
            label={t.highlightSame}
            onPress={toggleHighlightSame}
            active={highlightSameNumbers}
            colors={colors}
            roomy={toolsRoomy}
            minHeight={toolMinH}
            padV={toolPadV}
          />
        </View>

        <View
          style={[
            styles.pad,
            { paddingHorizontal: padSide, gap: padGap, marginTop: toolsToPadGap },
          ]}
        >
          {numbers.map((n) => {
            const left = remainingByNumber[n] ?? 0;
            const exhausted = showNumberRemainders && left === 0;
            return (
              <BouncePressable
                key={n}
                onPress={() => inputNumber(n)}
                disabled={exhausted}
                haptic={!exhausted}
                style={[
                  styles.num,
                  numPadRoomy ? styles.numRoomy : styles.numTight,
                  {
                    width: numW,
                    height: numBtnH,
                    backgroundColor:
                      highlightedNumber === n && !exhausted
                        ? colors.accentSoft
                        : colors.surface,
                    borderColor: colors.gridLine,
                    opacity: exhausted ? 0.38 : 1,
                  },
                ]}
              >
                <View style={styles.numInner}>
                  <Text
                    style={{
                      color: exhausted ? colors.inkSoft : colors.ink,
                      fontSize: numFont,
                      fontWeight: '800',
                      lineHeight: numFont + 3,
                    }}
                  >
                    {n}
                  </Text>
                  {showNumberRemainders ? (
                    <Text
                      style={{
                        color: exhausted ? colors.inkSoft : colors.accent,
                        fontSize: 12,
                        fontWeight: '800',
                        lineHeight: 14,
                        marginTop: 1,
                      }}
                    >
                      {left}
                    </Text>
                  ) : null}
                </View>
              </BouncePressable>
            );
          })}
        </View>

      </View>

      <Modal visible={hasWon && winUiReady} transparent animationType="fade">
        <View
          ref={modalBgRef}
          collapsable={false}
          style={[
            styles.modalBg,
            {
              // Light mode: dim down. Dark mode: lift with a lighter veil so the card pops.
              backgroundColor: darkMode ? 'rgba(170, 180, 195, 0.42)' : 'rgba(0,0,0,0.45)',
            },
          ]}
        >
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: colors.surface,
                borderWidth: darkMode ? 1 : 0,
                borderColor: darkMode ? colors.gridLine : 'transparent',
              },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.accent }]}>{t.wonderful}</Text>
            <Text style={{ color: colors.ink, textAlign: 'center', marginBottom: 8 }}>
              {t.solvedMessage(mode, difficulty)}
            </Text>
            {lastWinCount != null ? (
              <Text style={{ color: colors.inkSoft, marginBottom: 4, textAlign: 'center' }}>
                🏆 {lastWinCount}
              </Text>
            ) : null}
            <PizzaProgressView
              stageRef={fortuneStageRef}
              pixels={pizza.pixels}
              completed={pizza.completed}
              rewardId={pizza.rewardId}
              revealId={pizza.justCompleted ? pizza.lastCompletedId : null}
              size={150}
              caption={
                pizza.justCompleted ? t.pizzaNext : t.pizzaCaption(pizza.pixels, PIZZA_SLOTS)
              }
              gainLabel={
                pizza.justCompleted && pizza.lastCompletedId
                  ? t.pizzaFull(
                      language === 'zh-Hant'
                        ? rewardById(pizza.lastCompletedId).nameZh
                        : rewardById(pizza.lastCompletedId).nameEn,
                    )
                  : pizza.lastGain > 0
                    ? t.pizzaGain(pizza.lastGain)
                    : undefined
              }
              captionColor={colors.inkSoft}
              gainColor={colors.accent}
              doneColor={colors.warm}
              coverColor={colors.fortuneMash}
            />
            <Pressable
              style={[styles.modalBtn, { backgroundColor: colors.accent, marginTop: 8 }]}
              onPress={async () => {
                resetWinBanner();
                await startNewGame(mode, difficulty);
              }}
            >
              <Text style={styles.modalBtnText}>{t.playAgain}</Text>
            </Pressable>
            <Pressable
              style={[styles.modalBtn, { backgroundColor: colors.highlight, marginTop: 10 }]}
              onPress={() => {
                resetWinBanner();
                // Always land on Home (not CasualPlay / Favorites if those were underneath).
                nav.popToTop();
              }}
            >
              <Text style={{ color: colors.ink, fontWeight: '800', textAlign: 'center' }}>
                {t.home}
              </Text>
            </Pressable>
          </View>
          {/* Above popup; pointerEvents none → buttons still receive taps */}
          <WinCelebration active={hasWon && winUiReady} />
          {/* Fortune image square lifted above confetti only */}
          {fortuneStageFrame ? (
            <View
              pointerEvents="none"
              style={[
                styles.fortuneStageLift,
                {
                  left: fortuneStageFrame.x,
                  top: fortuneStageFrame.y,
                  width: fortuneStageFrame.w,
                  height: fortuneStageFrame.h,
                },
              ]}
            >
              <PizzaProgressView
                squareOnly
                pixels={pizza.pixels}
                completed={pizza.completed}
                rewardId={pizza.rewardId}
                revealId={pizza.justCompleted ? pizza.lastCompletedId : null}
                size={fortuneStageFrame.w}
                coverColor={colors.fortuneMash}
              />
            </View>
          ) : null}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function Tool({
  label,
  icon,
  iconNode,
  onPress,
  disabled,
  active,
  colors,
  roomy,
  minHeight,
  padV,
}: {
  label: string;
  icon?: string;
  iconNode?: React.ReactNode;
  onPress: () => void;
  disabled?: boolean;
  active?: boolean;
  colors: { surface: string; accent: string; ink: string; gridLine: string; inkSoft: string };
  roomy?: boolean;
  minHeight?: number;
  padV?: number;
}) {
  // Preview: icons only (labels hidden). Pass through accessibilityLabel.
  return (
    <BouncePressable
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={label}
      style={[
        styles.tool,
        roomy && styles.toolRoomy,
        {
          backgroundColor: active ? colors.accent : colors.surface,
          borderColor: colors.gridLine,
          opacity: disabled ? 0.4 : 1,
          ...(minHeight != null ? { minHeight } : null),
          ...(padV != null ? { paddingVertical: padV } : null),
        },
      ]}
    >
      {iconNode ? (
        <View style={styles.toolIconWrap}>{iconNode}</View>
      ) : icon ? (
        <Text style={[styles.toolIcon, { color: active ? '#fff' : colors.ink }]}>
          {icon}
        </Text>
      ) : null}
    </BouncePressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  preparingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  /**
   * Play canvas (timer + board slot + score) — siblings so grid never covers chrome.
   * Slightly taller band so 9×9 can reach pre-ad classic size.
   */
  /** Keep board slot large (same feel as when you said 棋盤 size looked OK). */
  playBand: {
    flex: 7,
    minHeight: 0,
    width: '100%',
    overflow: 'hidden',
  },
  top: {
    width: '100%',
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexShrink: 0,
  },
  topBtn: { fontWeight: '800', fontSize: 16 },
  infoBlock: {
    width: '100%',
    paddingHorizontal: 16,
    marginBottom: 4,
    gap: 6,
    flexShrink: 0,
  },
  statsRow: {
    paddingHorizontal: 4,
    paddingTop: 4,
    paddingBottom: 0,
    flexShrink: 0,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoText: {
    fontSize: 17,
    fontWeight: '700',
  },
  seriousChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1.5,
  },
  pauseBtn: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pauseIcon: {
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 32,
  },
  boardArea: {
    flex: 1,
    width: '100%',
    minHeight: 0,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  boardGroup: {
    alignItems: 'center',
    maxWidth: '100%',
    maxHeight: '100%',
  },
  grid: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 4,
  },
  bottomBlock: {
    flex: 3,
    width: '100%',
    minHeight: 0,
    paddingBottom: 8,
    justifyContent: 'flex-start',
    overflow: 'hidden',
  },
  bottomBlockTight: {
    paddingBottom: 4,
  },
  debugFillBtn: {
    alignSelf: 'center',
    borderWidth: 1.5,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 8,
  },
  debugFillText: {
    fontSize: 13,
    fontWeight: '800',
  },
  tools: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 8,
    marginBottom: 6,
    marginTop: 2,
  },
  toolsTight: {
    gap: 4,
    marginBottom: 0,
    paddingHorizontal: 6,
  },
  toolsRoomy: {
    marginBottom: 0,
    paddingHorizontal: 12,
  },
  tool: {
    width: '30%',
    maxWidth: 130,
    minHeight: 44,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  toolRoomy: {
    borderRadius: 12,
  },
  toolIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolIcon: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 32,
    textAlign: 'center',
  },
  pad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  num: {
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  numTight: {
    marginBottom: 4,
    borderRadius: 8,
  },
  numRoomy: {
    marginBottom: 8,
    borderRadius: 10,
  },
  numInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBg: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    // Padding on the card only — keeps confetti overlay truly full-screen centered
    paddingHorizontal: 24,
  },
  modalCard: {
    width: '100%',
    borderRadius: 18,
    padding: 22,
  },
  fortuneStageLift: {
    position: 'absolute',
    zIndex: 40,
    elevation: 40,
  },
  modalTitle: { fontSize: 28, fontWeight: '900', textAlign: 'center', marginBottom: 8 },
  modalBtn: { paddingVertical: 14, borderRadius: 12 },
  modalBtnText: { color: '#fff', fontWeight: '800', textAlign: 'center', fontSize: 16 },
});
