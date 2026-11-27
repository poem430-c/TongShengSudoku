import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';

type Props = {
  ink: string;
  line: string;
  accentSoft?: string;
  size?: number;
};

function shuffleNine(): number[] {
  const a = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Loading 3×3: 1–9 in random seats.
 * One looping progress value (native driver) — does NOT need JS between
 * cells, so the scan keeps moving while puzzle generation blocks the JS thread.
 */
export function SudokuLoadingGrid({
  ink,
  line,
  accentSoft = 'rgba(27,107,74,0.35)',
  size = 66,
}: Props) {
  const nums = useMemo(() => shuffleNine(), []);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    progress.setValue(0);
    const stepMs = 110;
    const loop = Animated.loop(
      Animated.timing(progress, {
        toValue: 9,
        duration: stepMs * 9,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => {
      loop.stop();
      progress.stopAnimation();
    };
  }, [progress]);

  const fontSize = Math.max(9, Math.round(size * 0.28 * 0.7));

  return (
    <View style={styles.wrap}>
      <View
        style={[
          styles.grid,
          {
            width: size,
            height: size,
            borderColor: ink,
          },
        ]}
      >
        {[0, 1, 2].map((row) => (
          <View key={row} style={styles.row}>
            {[0, 1, 2].map((col) => {
              const idx = row * 3 + col;
              // Peak when progress is in the middle of this cell's slot
              const opacity = progress.interpolate({
                inputRange: [idx - 0.15, idx + 0.35, idx + 0.85, idx + 1.15],
                outputRange: [0.4, 1, 1, 0.4],
                extrapolate: 'clamp',
              });
              const washOpacity = progress.interpolate({
                inputRange: [idx - 0.15, idx + 0.35, idx + 0.85, idx + 1.15],
                outputRange: [0, 0.9, 0.9, 0],
                extrapolate: 'clamp',
              });
              return (
                <View
                  key={col}
                  style={[
                    styles.cell,
                    {
                      borderColor: line,
                      borderRightWidth: col < 2 ? StyleSheet.hairlineWidth * 2 : 0,
                      borderBottomWidth: row < 2 ? StyleSheet.hairlineWidth * 2 : 0,
                    },
                  ]}
                >
                  <Animated.View
                    pointerEvents="none"
                    style={[
                      styles.wash,
                      {
                        backgroundColor: accentSoft,
                        opacity: washOpacity,
                      },
                    ]}
                  />
                  <Animated.Text
                    style={[
                      styles.num,
                      {
                        color: ink,
                        fontSize,
                        lineHeight: fontSize + 2,
                        opacity,
                      },
                    ]}
                    allowFontScaling={false}
                  >
                    {nums[idx]}
                  </Animated.Text>
                </View>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    borderWidth: 2,
    borderRadius: 3,
    overflow: 'hidden',
  },
  row: {
    flex: 1,
    flexDirection: 'row',
  },
  cell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  wash: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  num: {
    fontWeight: '800',
    textAlign: 'center',
    includeFontPadding: false,
    zIndex: 1,
    ...Platform.select({
      android: { textAlignVertical: 'center' as const },
      default: {},
    }),
  },
});
