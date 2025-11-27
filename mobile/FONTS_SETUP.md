# Custom Fonts Setup for Afribit NFC App

## Recommended Fonts
1. **Space Grotesk** - Headers & Primary UI
2. **Rajdhani** - Numbers & Stats

## Installation Steps (To be completed)

### 1. Download Fonts
- Space Grotesk: https://fonts.google.com/specimen/Space+Grotesk
- Rajdhani: https://fonts.google.com/specimen/Rajdhani

### 2. Add Font Files
Place `.ttf` files in: `mobile/assets/fonts/`
- SpaceGrotesk-Regular.ttf
- SpaceGrotesk-Medium.ttf
- SpaceGrotesk-Bold.ttf
- Rajdhani-Medium.ttf
- Rajdhani-SemiBold.ttf
- Rajdhani-Bold.ttf

### 3. Link Fonts
```bash
cd mobile
npx react-native-asset
```

### 4. Verify Installation
Fonts will be automatically linked to Android and iOS projects.

## Current Status
- ✅ Theme system updated with font references
- ✅ react-native.config.js configured
- ⏳ Font files need to be downloaded and added
- ⏳ Fonts need to be linked with react-native-asset

## Fallback
App currently uses system fonts (Roboto on Android) as fallback.
