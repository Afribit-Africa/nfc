import { Platform, TextStyle } from 'react-native';

// Modern typography system with tech fonts
export const typography = {
  // Font families - Tech aesthetic
  fonts: {
    // Primary font - Space Grotesk (will be added)
    primary: Platform.select({
      ios: 'SpaceGrotesk-Regular',
      android: 'SpaceGrotesk-Regular',
      default: 'System',
    }),
    primaryMedium: Platform.select({
      ios: 'SpaceGrotesk-Medium',
      android: 'SpaceGrotesk-Medium',
      default: 'System',
    }),
    primaryBold: Platform.select({
      ios: 'SpaceGrotesk-Bold',
      android: 'SpaceGrotesk-Bold',
      default: 'System',
    }),

    // Secondary font - Rajdhani (numbers/stats)
    secondary: Platform.select({
      ios: 'Rajdhani-Medium',
      android: 'Rajdhani-Medium',
      default: 'System',
    }),
    secondarySemiBold: Platform.select({
      ios: 'Rajdhani-SemiBold',
      android: 'Rajdhani-SemiBold',
      default: 'System',
    }),
    secondaryBold: Platform.select({
      ios: 'Rajdhani-Bold',
      android: 'Rajdhani-Bold',
      default: 'System',
    }),

    // Fallback to system fonts
    regular: Platform.select({
      ios: 'System',
      android: 'Roboto',
      default: 'System',
    }),
    medium: Platform.select({
      ios: 'System',
      android: 'Roboto-Medium',
      default: 'System',
    }),
    bold: Platform.select({
      ios: 'System',
      android: 'Roboto-Bold',
      default: 'System',
    }),
  },

  // Font sizes
  sizes: {
    xs: 11,
    sm: 13,
    base: 15,
    lg: 17,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    '5xl': 48,
  },

  // Line heights
  lineHeights: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
  },

  // Letter spacing for tech aesthetic
  letterSpacing: {
    tighter: -1,
    tight: -0.5,
    normal: 0,
    wide: 0.5,
    wider: 1,
    widest: 2,
  },

  // Pre-defined text styles
  styles: {
    // Headers
    h1: {
      fontSize: 36,
      fontWeight: '700' as TextStyle['fontWeight'],
      lineHeight: 44,
      letterSpacing: -0.5,
    },
    h2: {
      fontSize: 28,
      fontWeight: '700' as TextStyle['fontWeight'],
      lineHeight: 36,
      letterSpacing: -0.3,
    },
    h3: {
      fontSize: 24,
      fontWeight: '600' as TextStyle['fontWeight'],
      lineHeight: 32,
      letterSpacing: 0,
    },
    h4: {
      fontSize: 20,
      fontWeight: '600' as TextStyle['fontWeight'],
      lineHeight: 28,
      letterSpacing: 0,
    },
    body: {
      fontSize: 16,
      fontWeight: '400' as TextStyle['fontWeight'],
      lineHeight: 24,
      letterSpacing: 0,
    },
    bodyLarge: {
      fontSize: 18,
      fontWeight: '400' as TextStyle['fontWeight'],
      lineHeight: 28,
      letterSpacing: 0,
    },
    bodySmall: {
      fontSize: 14,
      fontWeight: '400' as TextStyle['fontWeight'],
      lineHeight: 20,
      letterSpacing: 0,
    },
    caption: {
      fontSize: 12,
      fontWeight: '400' as TextStyle['fontWeight'],
      lineHeight: 16,
      letterSpacing: 0.3,
    },
    button: {
      fontSize: 16,
      fontWeight: '600' as TextStyle['fontWeight'],
      lineHeight: 24,
      letterSpacing: 0.5,
    },
    buttonLarge: {
      fontSize: 18,
      fontWeight: '700' as TextStyle['fontWeight'],
      lineHeight: 28,
      letterSpacing: 0.5,
    },
  },
};
