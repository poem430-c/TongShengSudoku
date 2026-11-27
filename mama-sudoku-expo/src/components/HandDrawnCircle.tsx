import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

type Props = {
  color: string;
  /** Day-of-month (or any int) so each circle looks a bit different. */
  seed?: number;
  size?: number;
};

/**
 * Imperfect pen-style circle (通勝 tear-off vibe) — not a clean UI oval.
 * Two slightly mismatched strokes + per-day wobble / rotation.
 */
export function HandDrawnCircle({ color, seed = 0, size = 28 }: Props) {
  const { rotate, scaleX, scaleY, pathA, pathB } = useMemo(() => {
    const s = Math.abs(seed) || 1;
    const wobble = (n: number, amt: number) => ((s * n) % 100) / 100 * amt - amt / 2;

    // Approximate circle through 8 points with uneven radius (hand shake).
    const pts = (baseR: number, phase: number) => {
      const out: { x: number; y: number }[] = [];
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + phase;
        const r = baseR + wobble(i * 17 + phase * 40, 1.6);
        out.push({
          x: 14 + Math.cos(a) * r,
          y: 14 + Math.sin(a) * (r * (0.92 + wobble(i * 3, 0.08))),
        });
      }
      return out;
    };

    const toPath = (points: { x: number; y: number }[]) => {
      // Closed cubic loop through the points (smooth but uneven).
      const n = points.length;
      let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
      for (let i = 0; i < n; i++) {
        const p0 = points[(i - 1 + n) % n];
        const p1 = points[i];
        const p2 = points[(i + 1) % n];
        const p3 = points[(i + 2) % n];
        // Catmull-Rom → cubic Bezier
        const c1x = p1.x + (p2.x - p0.x) / 6;
        const c1y = p1.y + (p2.y - p0.y) / 6;
        const c2x = p2.x - (p3.x - p1.x) / 6;
        const c2y = p2.y - (p3.y - p1.y) / 6;
        d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
      }
      return d;
    };

    return {
      rotate: wobble(9, 10),
      scaleX: 1 + wobble(11, 0.04),
      scaleY: 1 + wobble(13, 0.04),
      // Radius sized so the ring frames the day digit (center of 28×28 viewBox).
      pathA: toPath(pts(11.2, 0.15)),
      pathB: toPath(pts(11.6, 0.55)),
    };
  }, [seed]);

  return (
    <View pointerEvents="none" style={[styles.wrap, { width: size, height: size }]}>
      <View
        style={{
          width: size,
          height: size,
          transform: [{ rotate: `${rotate}deg` }, { scaleX }, { scaleY }],
        }}
      >
        <Svg width={size} height={size} viewBox="0 0 28 28">
          <Path
            d={pathA}
            stroke={color}
            strokeWidth={1.55}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.9}
          />
          <Path
            d={pathB}
            stroke={color}
            strokeWidth={1.15}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.45}
          />
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    top: 0,
    zIndex: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
