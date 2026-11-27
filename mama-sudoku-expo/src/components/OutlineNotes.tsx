import React from 'react';
import { View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

type Props = {
  color: string;
  size?: number;
};

/** Outline notepad + pen — stroke weight matches OutlineUndo / OutlineHint. */
export function OutlineNotes({ color, size = 22 }: Props) {
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        {/* Page */}
        <Rect
          x={4.2}
          y={3.4}
          width={12.2}
          height={16.2}
          rx={1.4}
          stroke={color}
          strokeWidth={1.7}
        />
        {/* Ruled lines */}
        <Path
          d="M7.2 8.2 H13.6"
          stroke={color}
          strokeWidth={1.55}
          strokeLinecap="round"
        />
        <Path
          d="M7.2 11.4 H13.6"
          stroke={color}
          strokeWidth={1.55}
          strokeLinecap="round"
        />
        <Path
          d="M7.2 14.6 H11.2"
          stroke={color}
          strokeWidth={1.55}
          strokeLinecap="round"
        />
        {/* Pen */}
        <Path
          d="M14.2 13.2 L19.4 8 L20.6 9.2 L15.4 14.4 L13.6 15 L14.2 13.2 Z"
          stroke={color}
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}
