import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { colors } from '@/theme';

interface BitcoinLogoProps {
  size?: number;
  color?: string;
}

export const BitcoinLogo: React.FC<BitcoinLogoProps> = ({
  size = 80,
  color = colors.primary,
}) => {
  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        {/* Background Circle */}
        <Circle cx="50" cy="50" r="48" fill={color} />

        {/* Bitcoin B Symbol */}
        <Path
          d="M 63.033,38.797 C 63.933,32.183 58.683,28.587 51.733,26.493 L 53.933,17.683 L 48.683,16.353 L 46.553,24.883 C 45.213,24.553 43.833,24.243 42.463,23.933 L 44.613,15.353 L 39.363,14.023 L 37.163,22.833 C 36.073,22.583 35.003,22.333 33.973,22.073 L 33.983,22.023 L 26.483,20.213 L 25.073,25.843 C 25.073,25.843 29.003,26.793 28.923,26.843 C 31.073,27.373 31.463,28.863 31.393,30.043 L 28.893,40.133 C 29.043,40.173 29.243,40.223 29.473,40.303 L 28.883,40.163 L 25.373,54.963 C 25.113,55.633 24.453,56.633 22.903,56.263 C 22.953,56.333 19.053,55.323 19.053,55.323 L 16.483,61.393 L 23.543,63.103 C 24.763,63.403 25.963,63.713 27.143,64.013 L 24.913,72.933 L 30.153,74.263 L 32.353,65.453 C 33.743,65.813 35.093,66.153 36.413,66.473 L 34.223,75.233 L 39.473,76.563 L 41.703,67.653 C 50.643,69.363 57.323,68.693 60.213,60.563 C 62.533,53.933 60.173,50.293 55.323,48.043 C 58.783,47.273 61.393,44.933 63.033,38.797 Z M 52.253,57.193 C 50.573,63.923 39.423,60.413 35.673,59.423 L 38.593,47.533 C 42.343,48.533 54.013,50.263 52.253,57.193 Z M 53.933,38.693 C 52.393,44.833 43.183,41.873 40.073,41.043 L 42.713,30.373 C 45.823,31.203 55.543,32.343 53.933,38.693 Z"
          fill={colors.black}
        />
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
