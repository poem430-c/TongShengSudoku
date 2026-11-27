import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

type Props = {
  color: string;
  /** Remaining hints — shown in a small outline circle badge. */
  count: number;
  badgeBg?: string;
  size?: number;
};

/** Outline lightbulb with count badge on the bulb. */
export function OutlineHint({
  color,
  count,
  badgeBg = '#fff',
  size = 22,
}: Props) {
  const badge = Math.max(20, Math.round(size * 0.78));
  const fontSize = count > 9 ? 12 : 14;

  // Nudge bulb + badge down together so the pair sits more centered in the tool.
  const shiftY = 3;

  return (
    <View style={{ width: size + 8, height: size + 4 + shiftY, paddingTop: shiftY }}>
      <View style={{ width: size + 8, height: size + 4 }}>
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          {/* Bulb */}
          <Path
            d="M12 3.4 C8.9 3.4 6.4 5.9 6.4 9 C6.4 11.1 7.5 12.9 9.1 13.9 V16.2 C9.1 16.7 9.5 17.1 10 17.1 H14 C14.5 17.1 14.9 16.7 14.9 16.2 V13.9 C16.5 12.9 17.6 11.1 17.6 9 C17.6 5.9 15.1 3.4 12 3.4 Z"
            stroke={color}
            strokeWidth={1.55}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Base lines */}
          <Path
            d="M10 19 H14"
            stroke={color}
            strokeWidth={1.55}
            strokeLinecap="round"
          />
          <Path
            d="M10.6 21 H13.4"
            stroke={color}
            strokeWidth={1.55}
            strokeLinecap="round"
          />
        </Svg>
        <View
          style={[
            styles.badge,
            {
              width: badge,
              height: badge,
              borderRadius: badge / 2,
              borderColor: color,
              backgroundColor: badgeBg,
            },
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              { color, fontSize, lineHeight: fontSize + 2 },
            ]}
          >
            {count}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    right: -4,
    top: -2,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontWeight: '800',
    textAlign: 'center',
  },
});
