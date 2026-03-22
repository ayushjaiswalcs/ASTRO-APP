import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import Svg, { Circle, Path, Defs, ClipPath, Rect } from 'react-native-svg';
import { COLORS } from '../../theme';

const MOON_SIZE = 140;
const MOON_R = MOON_SIZE / 2 - 10;

export default function MoonVisual({ illumination = 0.5, phaseName = '' }) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.06,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  // Determine shadow based on illumination (0 to 1)
  const illum = Math.max(0, Math.min(1, illumination));
  const cx = MOON_SIZE / 2;
  const cy = MOON_SIZE / 2;

  // Build the shadow path
  // We draw the lit portion's edge as an ellipse arc
  const isWaxing = phaseName?.toLowerCase().includes('waxing') || illum < 0.5;

  // Shadow path: we clip a circle and draw the dark part
  // For simplicity, we use an overlay approach
  const shadowWidth = Math.abs(1 - 2 * illum) * MOON_R;
  const shadowCurveDir = illum < 0.5 ? 1 : -1;

  // Build shadow overlay path
  let shadowPath = '';
  if (illum < 0.5) {
    // More than half in shadow - shadow from right
    const rx = (1 - 2 * illum) * MOON_R;
    shadowPath = `
      M ${cx} ${cy - MOON_R}
      A ${MOON_R} ${MOON_R} 0 0 1 ${cx} ${cy + MOON_R}
      A ${rx} ${MOON_R} 0 0 ${isWaxing ? 0 : 1} ${cx} ${cy - MOON_R}
      Z
    `;
  } else if (illum > 0.5) {
    // Less than half in shadow - shadow from left
    const rx = (2 * illum - 1) * MOON_R;
    shadowPath = `
      M ${cx} ${cy - MOON_R}
      A ${MOON_R} ${MOON_R} 0 0 0 ${cx} ${cy + MOON_R}
      A ${rx} ${MOON_R} 0 0 ${isWaxing ? 0 : 1} ${cx} ${cy - MOON_R}
      Z
    `;
  } else {
    // Exactly half
    shadowPath = isWaxing
      ? `M ${cx} ${cy - MOON_R} A ${MOON_R} ${MOON_R} 0 0 0 ${cx} ${cy + MOON_R} L ${cx} ${cy - MOON_R} Z`
      : `M ${cx} ${cy - MOON_R} A ${MOON_R} ${MOON_R} 0 0 1 ${cx} ${cy + MOON_R} L ${cx} ${cy - MOON_R} Z`;
  }

  return (
    <View style={styles.container}>
      {/* Glow behind moon */}
      <View style={styles.glowWrapper}>
        <View style={[styles.glow, { opacity: 0.15 + illum * 0.25 }]} />
      </View>

      <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
        <Svg width={MOON_SIZE} height={MOON_SIZE} viewBox={`0 0 ${MOON_SIZE} ${MOON_SIZE}`}>
          <Defs>
            <ClipPath id="moonClip">
              <Circle cx={cx} cy={cy} r={MOON_R} />
            </ClipPath>
          </Defs>

          {/* Moon surface - lit area */}
          <Circle
            cx={cx} cy={cy} r={MOON_R}
            fill="#E8E0D0"
          />

          {/* Subtle craters */}
          <Circle cx={cx - 15} cy={cy - 10} r={8} fill="#D8D0C0" opacity={0.5} />
          <Circle cx={cx + 20} cy={cy + 15} r={6} fill="#D0C8B8" opacity={0.4} />
          <Circle cx={cx + 5} cy={cy - 25} r={5} fill="#D0C8B8" opacity={0.3} />
          <Circle cx={cx - 20} cy={cy + 20} r={10} fill="#D8D0C0" opacity={0.35} />
          <Circle cx={cx + 15} cy={cy - 5} r={4} fill="#C8C0B0" opacity={0.3} />

          {/* Shadow overlay */}
          {illum < 1 && (
            <Path
              d={shadowPath}
              fill={COLORS.background}
              opacity={0.92}
              clipPath="url(#moonClip)"
            />
          )}

          {/* Rim light */}
          <Circle
            cx={cx} cy={cy} r={MOON_R}
            fill="none"
            stroke="#F0E8D8"
            strokeWidth={1.5}
            opacity={0.3}
          />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
  },
  glowWrapper: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    width: MOON_SIZE + 40,
    height: MOON_SIZE + 40,
    borderRadius: (MOON_SIZE + 40) / 2,
    backgroundColor: '#C9A227',
  },
});
