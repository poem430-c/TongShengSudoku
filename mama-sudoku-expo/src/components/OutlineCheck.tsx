import React from 'react';
import { View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

type Props = {
  color: string;
  size?: number;
};

/** Outline checkbox with check — matches other tool icon weight. */
export function OutlineCheck({ color, size = 28 }: Props) {
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Rect
          x={4}
          y={4}
          width={16}
          height={16}
          rx={2.2}
          stroke={color}
          strokeWidth={1.7}
        />
        <Path
          d="M7.8 12.2 L10.6 15 L16.4 8.6"
          stroke={color}
          strokeWidth={1.85}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}
