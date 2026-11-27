import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';

import {
  litVisualCells,
  PIZZA_SLOTS,
  VISUAL_CELLS,
  VISUAL_GRID,
} from '../config/pizzaProgress';
import { rewardById } from '../config/mysteryRewards';

type Props = {
  pixels: number;
  completed: number;
  rewardId: string;
  revealId?: string | null;
  size?: number;
  caption?: string;
  gainLabel?: string;
  captionColor?: string;
  gainColor?: string;
  doneColor?: string;
  /** Hide captions — for tight home layout. */
  compact?: boolean;
  /** Mash peel cover color (beige light / dark charcoal). */
  coverColor?: string;
  /** Ref on the fortune image square (for lifting above confetti). */
  stageRef?: React.Ref<React.ComponentRef<typeof View>>;
  /** Render only the image square (no captions). */
  squareOnly?: boolean;
};

/** Deterministic peel order so the same reward always uncovers the same way. */
function peelOrder(seed: string): number[] {
  const arr = Array.from({ length: VISUAL_CELLS }, (_, i) => i);
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  for (let i = arr.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) | 0;
    const j = Math.abs(h) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Emoji underneath. Opaque mash pixels cover it.
 * Wins remove hide-pixels one by one.
 *
 * Stage size is snapped to a multiple of the grid so every cell is the
 * same integer size — no thin last row/column from rounding or clip.
 */
export function PizzaProgressView({
  pixels,
  completed,
  rewardId,
  revealId,
  size = 160,
  caption,
  gainLabel,
  captionColor = '#4A5568',
  gainColor = '#0B6E4F',
  doneColor = '#C45C26',
  compact = false,
  coverColor = '#E8DFD2',
  stageRef,
  squareOnly = false,
}: Props) {
  const celebrating = Boolean(revealId);
  const showingId = celebrating ? revealId! : rewardId;
  const reward = rewardById(showingId);

  const progress = celebrating
    ? 1
    : Math.max(0, Math.min(1, pixels / PIZZA_SLOTS));

  const removed = celebrating ? VISUAL_CELLS : litVisualCells(pixels);
  const hiddenLeft = VISUAL_CELLS - removed;

  const order = useMemo(() => peelOrder(showingId), [showingId]);
  const covered = useMemo(() => new Set(order.slice(removed)), [order, removed]);

  const n = VISUAL_GRID;
  const cell = Math.max(1, Math.floor(size / n));
  const grid = cell * n;
  const radius = Math.min(14, Math.round(grid * 0.12));
  const emojiSize = Math.round(grid * 0.5);
  const hideColor = coverColor;

  const mashRects = useMemo(() => {
    if (hiddenLeft <= 0) return null;
    return Array.from({ length: VISUAL_CELLS }, (_, i) => {
      if (!covered.has(i)) return null;
      const row = Math.floor(i / n);
      const col = i % n;
      return (
        <Rect
          key={i}
          x={col * cell}
          y={row * cell}
          width={cell}
          height={cell}
          fill={hideColor}
        />
      );
    });
  }, [covered, hiddenLeft, cell, n, hideColor]);

  const stage = (
    <View
      ref={stageRef}
      collapsable={false}
      style={[
        styles.stage,
        {
          width: grid,
          height: grid,
          borderRadius: radius,
          backgroundColor: reward.fill,
        },
      ]}
    >
      <View style={[styles.emojiLayer, { width: grid, height: grid }]}>
        <Text style={{ fontSize: emojiSize, lineHeight: emojiSize * 1.15 }}>
          {reward.emoji}
        </Text>
      </View>

      {hiddenLeft > 0 ? (
        <Svg
          pointerEvents="none"
          width={grid}
          height={grid}
          style={StyleSheet.absoluteFill}
        >
          {mashRects}
        </Svg>
      ) : null}
    </View>
  );

  if (squareOnly) return stage;

  return (
    <View style={[styles.wrap, compact && styles.wrapCompact]}>
      {stage}

      {!compact ? (
        <>
          <Text style={[styles.frac, { color: captionColor }]}>
            {removed} / {VISUAL_CELLS} · {Math.round(progress * 100)}%
          </Text>
          {caption ? (
            <Text style={[styles.caption, { color: captionColor }]}>{caption}</Text>
          ) : null}
          {gainLabel ? (
            <Text style={[styles.gain, { color: gainColor }]}>{gainLabel}</Text>
          ) : null}
          {completed > 0 ? (
            <Text style={[styles.done, { color: doneColor }]}>✨ × {completed}</Text>
          ) : null}
        </>
      ) : (
        <Text style={[styles.fracCompact, { color: captionColor }]}>
          {Math.round(progress * 100)}%
          {completed > 0 ? ` · ✨${completed}` : ''}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', marginVertical: 4 },
  wrapCompact: { marginVertical: 0 },
  stage: {
    overflow: 'hidden',
    position: 'relative',
  },
  emojiLayer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  frac: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: '800',
  },
  fracCompact: {
    marginTop: 2,
    fontSize: 11,
    fontWeight: '800',
  },

  caption: {
    marginTop: 6,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    paddingHorizontal: 12,
  },
  gain: {
    marginTop: 4,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  done: {
    marginTop: 4,
    fontSize: 15,
    fontWeight: '800',
  },
});
