import React from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

type Props = {
  color: string;
  size?: number;
};

/** Outline eraser — stroke weight matches other tool icons. */
export function OutlineEraser({ color, size = 22 }: Props) {
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        {/* Eraser body (tilted rectangle) */}
        <Path
          d="M5.2 14.4 L12.8 6.8 C13.5 6.1 14.6 6.1 15.3 6.8 L18.2 9.7 C18.9 10.4 18.9 11.5 18.2 12.2 L10.6 19.8 C9.9 20.5 8.8 20.5 8.1 19.8 L5.2 16.9 C4.5 16.2 4.5 15.1 5.2 14.4 Z"
          stroke={color}
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Ferrule / band across eraser */}
        <Path
          d="M8.4 17.6 L14.9 11.1"
          stroke={color}
          strokeWidth={1.7}
          strokeLinecap="round"
        />
        {/* Paper wipe line */}
        <Path
          d="M4.5 20.6 H15.5"
          stroke={color}
          strokeWidth={1.7}
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}
