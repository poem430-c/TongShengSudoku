import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

type Props = {
  color: string;
  size?: number;
};

/**
 * Monochrome outline stopwatch — same line weight as OutlineMedal (not emoji ⏱).
 */
export function OutlineClock({ color, size = 13 }: Props) {
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 16 16">
        {/* Top button */}
        <Path
          d="M6.2 2.2 H9.8"
          stroke={color}
          strokeWidth={1.35}
          strokeLinecap="round"
        />
        <Path
          d="M8 2.2 V3.6"
          stroke={color}
          strokeWidth={1.25}
          strokeLinecap="round"
        />
        {/* Side lug */}
        <Path
          d="M12.2 5.2 L13.4 4.2"
          stroke={color}
          strokeWidth={1.2}
          strokeLinecap="round"
        />
        {/* Watch body */}
        <Circle
          cx={8}
          cy={9}
          r={5}
          stroke={color}
          strokeWidth={1.35}
          fill="none"
        />
        {/* Hands */}
        <Path
          d="M8 9 V6.2"
          stroke={color}
          strokeWidth={1.25}
          strokeLinecap="round"
        />
        <Path
          d="M8 9 L10.2 10.4"
          stroke={color}
          strokeWidth={1.25}
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}
