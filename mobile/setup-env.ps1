# Afribit NFC - Android Development Environment Setup
# Run this script to set environment variables for Android development

Write-Host "🔧 Setting up Android development environment..." -ForegroundColor Cyan
Write-Host ""

# Set ANDROID_HOME
$env:ANDROID_HOME = "C:\Users\Spira\AppData\Local\Android\Sdk"
Write-Host "✅ ANDROID_HOME = $env:ANDROID_HOME" -ForegroundColor Green

# Set JAVA_HOME
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
Write-Host "✅ JAVA_HOME = $env:JAVA_HOME" -ForegroundColor Green

# Update PATH
$env:Path = "C:\Program Files\Android\Android Studio\jbr\bin;" + $env:Path
$env:Path += ";C:\Users\Spira\AppData\Local\Android\Sdk\platform-tools"
$env:Path += ";C:\Users\Spira\AppData\Local\Android\Sdk\emulator"
$env:Path += ";C:\Users\Spira\AppData\Local\Android\Sdk\tools"
Write-Host "✅ PATH updated with Android tools" -ForegroundColor Green

Write-Host ""
Write-Host "✅ Environment configured!" -ForegroundColor Green
Write-Host ""
Write-Host "📱 Available commands:" -ForegroundColor Cyan
Write-Host "   adb devices              - List connected devices"
Write-Host "   npm run android          - Build and run app"
Write-Host "   npm start                - Start Metro bundler"
Write-Host ""

# Check devices
Write-Host "📱 Connected devices:" -ForegroundColor Cyan
adb devices
