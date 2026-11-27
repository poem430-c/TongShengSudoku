import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

type Props = {
  color: string;
  size?: number;
};

/**
 * Monochrome outline medal (⏱-like line icon) — not the colorful 🏅 emoji,
 * and not ⭐ so it won’t mix with Favorites.
 */
export function OutlineMedal({ color, size = 13 }: Props) {
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 16 16">
        {/* Ribbon tails */}
        <Path
          d="M5.2 9.6 L3.4 14.2 L6.1 12.4 L8 14.5 L9.9 12.4 L12.6 14.2 L10.8 9.6"
          stroke={color}
          strokeWidth={1.25}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Medal disc */}
        <Circle
          cx={8}
          cy={6.2}
          r={4.1}
          stroke={color}
          strokeWidth={1.35}
          fill="none"
        />
        {/* Inner ring hint */}
        <Circle
          cx={8}
          cy={6.2}
          r={2.2}
          stroke={color}
          strokeWidth={1}
          fill="none"
          opacity={0.85}
        />
      </Svg>
    </View>
  );
}
