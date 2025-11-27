# Afribit NFC Mobile App - Quick Setup Script (Windows)
# Run this in PowerShell

Write-Host "🚀 Afribit NFC Mobile App Setup" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Check Node.js version
Write-Host "📋 Checking prerequisites..." -ForegroundColor Yellow
try {
    $nodeVersion = (node -v).TrimStart('v').Split('.')[0]
    if ([int]$nodeVersion -lt 18) {
        Write-Host "❌ Node.js 18+ required. Current: $(node -v)" -ForegroundColor Red
        Write-Host "   Download from: https://nodejs.org/" -ForegroundColor Yellow
        exit 1
    }
    Write-Host "✅ Node.js $(node -v) detected" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js not found. Please install from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

# Navigate to mobile directory
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptDir
Write-Host "📂 Working directory: $(Get-Location)" -ForegroundColor Cyan
Write-Host ""

# Install dependencies
Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
npm install

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    exit 1
}

# Check for Android SDK
Write-Host ""
Write-Host "🤖 Checking Android development environment..." -ForegroundColor Yellow
$adbPath = Get-Command adb -ErrorAction SilentlyContinue

if ($adbPath) {
    Write-Host "✅ Android Debug Bridge (adb) found" -ForegroundColor Green

    # Check for connected devices
    $devices = adb devices | Select-String -Pattern "device|emulator" | Measure-Object
    if ($devices.Count -gt 1) {  # First line is header
        Write-Host "✅ $($devices.Count - 1) Android device(s) connected" -ForegroundColor Green
        adb devices
    } else {
        Write-Host "⚠️  No Android devices connected" -ForegroundColor Yellow
        Write-Host "   Connect a device or start an emulator" -ForegroundColor Yellow
    }
} else {
    Write-Host "⚠️  Android SDK not found in PATH" -ForegroundColor Yellow
    Write-Host "   Install Android Studio: https://developer.android.com/studio" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📱 Next steps:" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Configure API endpoint in src/config/constants.ts:" -ForegroundColor White
Write-Host "   export const API_BASE_URL = 'http://YOUR_IP:3001/api';" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Find your computer's IP address:" -ForegroundColor White
Write-Host "   Get-NetIPAddress -AddressFamily IPv4 | Where-Object {`$_.IPAddress -like '192.168.*'}" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Start Metro bundler:" -ForegroundColor White
Write-Host "   npm start" -ForegroundColor Gray
Write-Host ""
Write-Host "4. Run the app:" -ForegroundColor White
Write-Host "   npm run android    # For Android" -ForegroundColor Gray
Write-Host ""
Write-Host "5. For physical device testing:" -ForegroundColor White
Write-Host "   - Enable NFC in device settings" -ForegroundColor Gray
Write-Host "   - Enable Developer mode" -ForegroundColor Gray
Write-Host "   - Enable USB debugging" -ForegroundColor Gray
Write-Host ""
Write-Host "📚 Documentation:" -ForegroundColor Cyan
Write-Host "   - Setup guide: ..\COMPLETE_SETUP_GUIDE.md" -ForegroundColor Gray
Write-Host "   - Mobile README: .\README.md" -ForegroundColor Gray
Write-Host "   - Backend setup: ..\backend\README.md" -ForegroundColor Gray
Write-Host ""
Write-Host "🎯 Happy coding! 🚀" -ForegroundColor Cyan
