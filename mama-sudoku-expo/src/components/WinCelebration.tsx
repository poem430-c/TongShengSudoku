import React, { useEffect, useMemo, useState } from 'react';
import {
  Animated,
  Easing,
  LayoutChangeEvent,
  StyleSheet,
  View,
} from 'react-native';

/** 彩紙：黃 / 白 / 米色（略深金方便喺暗幕睇到） */
const CONFETTI_COLORS = [
  '#F5C542',
  '#FFE566',
  '#FFFFFF',
  '#E8C547',
  '#FFF3B0',
  '#D4A84B',
  '#F8E7C2',
  '#FFEC8A',
];
const COUNT = 90;

function rnd(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

type Particle = {
  x: Animated.Value;
  y: Animated.Value;
  o: Animated.Value;
  s: Animated.Value;
  color: string;
  size: number;
};

/**
 * Full-screen confetti on top of the win popup.
 * Burst origin = actual center of this overlay (from onLayout).
 */
export function WinCelebration({ active }: { active: boolean }) {
  const [box, setBox] = useState({ w: 0, h: 0 });

  const particles = useMemo<Particle[]>(
    () =>
      Array.from({ length: COUNT }, (_, i) => ({
        x: new Animated.Value(0),
        y: new Animated.Value(0),
        o: new Animated.Value(0),
        s: new Animated.Value(0.5),
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        size: 4 + Math.floor(rnd(i, 1) * 4),
      })),
    [],
  );

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) setBox({ w: width, h: height });
  };

  useEffect(() => {
    if (!active || box.w < 8 || box.h < 8) return;

    const reach = Math.max(box.w, box.h) * 0.55;

    const anims = particles.map((p, i) => {
      // translate from overlay center (dots are placed at left/top = center)
      const startX = (rnd(i, 2) - 0.5) * 20;
      const startY = (rnd(i, 3) - 0.5) * 20;
      const angle = rnd(i, 4) * Math.PI * 2;
      const dist = 80 + rnd(i, 5) * reach;
      const endX = Math.cos(angle) * dist;
      const endY = Math.sin(angle) * dist;
      const delay = Math.floor(rnd(i, 6) * 400);
      const dur = 1400 + Math.floor(rnd(i, 7) * 1000);

      p.x.setValue(startX);
      p.y.setValue(startY);
      p.o.setValue(0);
      p.s.setValue(0.4);

      return Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(p.o, {
            toValue: 1,
            duration: 160,
            useNativeDriver: true,
          }),
          Animated.timing(p.s, {
            toValue: 1,
            duration: 400,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(p.x, {
            toValue: endX,
            duration: dur,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(p.y, {
            toValue: endY,
            duration: dur,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(p.o, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
      ]);
    });

    const handle = Animated.parallel(anims);
    handle.start();
    return () => handle.stop();
  }, [active, box.w, box.h, particles]);

  if (!active) return null;

  const cx = box.w / 2;
  const cy = box.h / 2;
  const ready = box.w >= 8 && box.h >= 8;

  return (
    <View
      style={styles.overlay}
      pointerEvents="none"
      collapsable={false}
      onLayout={onLayout}
    >
      {ready
        ? particles.map((p, i) => (
            <Animated.View
              key={i}
              collapsable={false}
              style={[
                styles.dot,
                {
                  width: p.size,
                  height: p.size,
                  borderRadius: p.size / 2,
                  backgroundColor: p.color,
                  left: cx,
                  top: cy,
                  marginLeft: -p.size / 2,
                  marginTop: -p.size / 2,
                  opacity: p.o,
                  transform: [
                    { translateX: p.x },
                    { translateY: p.y },
                    { scale: p.s },
                  ],
                },
              ]}
            />
          ))
        : null}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 20,
    elevation: 20,
  },
  dot: {
    position: 'absolute',
  },
});
