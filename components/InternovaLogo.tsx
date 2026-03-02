import React from 'react';
import Svg, { Path, Circle, Polygon } from 'react-native-svg';
import { View, Text, StyleSheet } from 'react-native';

// Icon Only - Rising Star with Upward Motion
export const InternovaIcon = ({ size = 80 }: { size?: number }) => (
  <View style={[styles.iconContainer, { width: size, height: size }]}>
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {/* Outer Circle */}
      <Circle cx="50" cy="50" r="45" fill="#1E3A8A" />
      
      {/* Rising Star Shape */}
      <Path
        d="M50 25 L55 40 L70 42 L58 52 L62 67 L50 58 L38 67 L42 52 L30 42 L45 40 Z"
        fill="#10B981"
      />
      
      {/* Upward Arrow Subtle Integration */}
      <Path
        d="M50 30 L50 45 M45 35 L50 30 L55 35"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  </View>
);

// Logo with Wordmark
export const InternovaLogo = ({ size = 200 }: { size?: number }) => {
  const iconSize = size * 0.3;
  const fontSize = size * 0.15;

  return (
    <View style={styles.logoContainer}>
      <InternovaIcon size={iconSize} />
      <Text style={[styles.wordmark, { fontSize, marginTop: size * 0.08 }]}>
        Internova
      </Text>
    </View>
  );
};

// Minimal App Icon Version
export const InternovaAppIcon = ({ size = 1024 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 1024 1024">
    {/* Background */}
    <Path d="M0 0 H1024 V1024 H0 Z" fill="#1E3A8A" />
    
    {/* Star with Launch Motion */}
    <Path
      d="M512 256 L563 410 L717 430 L594 532 L636 686 L512 594 L388 686 L430 532 L307 430 L461 410 Z"
      fill="#10B981"
    />
    
    {/* Upward Motion Lines */}
    <Path
      d="M512 307 L512 461 M461 358 L512 307 L563 358"
      stroke="#fff"
      strokeWidth="20"
      strokeLinecap="round"
      fill="none"
    />
  </Svg>
);

const styles = StyleSheet.create({
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
  },
  wordmark: {
    fontWeight: 'bold',
    color: '#111827',
    letterSpacing: -1,
  },
});
