import React from 'react';
import { View } from 'react-native';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';

type Props = {
  color: string;
  highlight?: string;
  size?: number;
};

/**
 * 3×3 line grid with matching “9”s at top-left & bottom-right (Highlight same).
 */
export function OutlineHighlightSame({
  color,
  highlight = 'rgba(74, 214, 163, 0.35)',
  size = 22,
}: Props) {
  const pad = 1.2;
  const gap = 0.8;
  const cell = (size - pad * 2 - gap * 2) / 3;

  const cellRect = (c: number, r: number) => {
    const x = pad + c * (cell + gap);
    const y = pad + r * (cell + gap);
    return { x, y };
  };

  const tl = cellRect(0, 0);
  const br = cellRect(2, 2);

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {Array.from({ length: 3 }, (_, r) =>
          Array.from({ length: 3 }, (_, c) => {
            const { x, y } = cellRect(c, r);
            const match = (c === 0 && r === 0) || (c === 2 && r === 2);
            return (
              <Rect
                key={`${c}-${r}`}
                x={x}
                y={y}
                width={cell}
                height={cell}
                rx={0.6}
                fill={match ? highlight : 'transparent'}
                stroke={color}
                strokeWidth={1.1}
              />
            );
          }),
        )}
        <SvgText
          x={tl.x + cell / 2}
          y={tl.y + cell / 2 + 0.5}
          fill={color}
          fontSize={cell * 0.72}
          fontWeight="700"
          textAnchor="middle"
          alignmentBaseline="central"
        >
          9
        </SvgText>
        <SvgText
          x={br.x + cell / 2}
          y={br.y + cell / 2 + 0.5}
          fill={color}
          fontSize={cell * 0.72}
          fontWeight="700"
          textAnchor="middle"
          alignmentBaseline="central"
        >
          9
        </SvgText>
      </Svg>
    </View>
  );
}
