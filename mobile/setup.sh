#!/bin/bash

# Afribit NFC Mobile App - Quick Setup Script
# This script installs dependencies and prepares the mobile app

set -e

echo "🚀 Afribit NFC Mobile App Setup"
echo "================================"
echo ""

# Check Node.js version
echo "📋 Checking prerequisites..."
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js 18+ required. Current: $(node -v)"
    echo "   Download from: https://nodejs.org/"
    exit 1
fi
echo "✅ Node.js $(node -v) detected"

# Navigate to mobile directory
cd "$(dirname "$0")"
echo "📂 Working directory: $(pwd)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Check if Android Studio is available
echo ""
echo "🤖 Checking Android development environment..."
if command -v adb &> /dev/null; then
    echo "✅ Android Debug Bridge (adb) found"

    # Check for connected devices
    DEVICES=$(adb devices | grep -v "List" | grep -E "device|emulator" | wc -l)
    if [ "$DEVICES" -gt 0 ]; then
        echo "✅ $DEVICES Android device(s) connected"
        adb devices
    else
        echo "⚠️  No Android devices connected"
        echo "   Connect a device or start an emulator"
    fi
else
    echo "⚠️  Android SDK not found in PATH"
    echo "   Install Android Studio: https://developer.android.com/studio"
fi

# Check for iOS development (macOS only)
if [[ "$OSTYPE" == "darwin"* ]]; then
    echo ""
    echo "🍎 Checking iOS development environment..."
    if command -v xcodebuild &> /dev/null; then
        echo "✅ Xcode found: $(xcodebuild -version | head -n1)"

        # Install CocoaPods dependencies
        echo "📦 Installing iOS dependencies..."
        cd ios
        pod install
        cd ..
        echo "✅ CocoaPods dependencies installed"
    else
        echo "⚠️  Xcode not found"
        echo "   Install from App Store for iOS development"
    fi
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "📱 Next steps:"
echo ""
echo "1. Configure API endpoint in src/config/constants.ts:"
echo "   export const API_BASE_URL = 'http://YOUR_IP:3001/api';"
echo ""
echo "2. Start Metro bundler:"
echo "   npm start"
echo ""
echo "3. Run the app:"
echo "   npm run android    # For Android"
echo "   npm run ios        # For iOS (macOS only)"
echo ""
echo "4. For physical device testing:"
echo "   - Enable NFC in device settings"
echo "   - Enable Developer mode"
echo "   - Enable USB debugging"
echo ""
echo "📚 Documentation:"
echo "   - Setup guide: ../COMPLETE_SETUP_GUIDE.md"
echo "   - Mobile README: ./README.md"
echo "   - Backend setup: ../backend/README.md"
echo ""
echo "🎯 Happy coding! 🚀"
