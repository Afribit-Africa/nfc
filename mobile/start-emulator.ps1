# Afribit NFC - Start Emulator Script
# This script starts the Android emulator with settings optimized for Windows

Write-Host "🚀 Starting Android Emulator..." -ForegroundColor Cyan
Write-Host ""

# Set environment variables
$env:ANDROID_HOME = "C:\Users\Spira\AppData\Local\Android\Sdk"
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
$env:Path = "C:\Program Files\Android\Android Studio\jbr\bin;" + $env:Path
$env:Path = "C:\Users\Spira\AppData\Local\Android\Sdk\platform-tools;" + $env:Path
$env:Path = "C:\Users\Spira\AppData\Local\Android\Sdk\emulator;" + $env:Path

Write-Host "📋 Emulator Options:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Start with hardware acceleration (fastest)" -ForegroundColor White
Write-Host "2. Start with software graphics (more compatible)" -ForegroundColor White
Write-Host "3. Use physical Android device instead" -ForegroundColor White
Write-Host "4. Open Android Studio to manage emulators" -ForegroundColor White
Write-Host ""

$choice = Read-Host "Choose option (1-4)"

switch ($choice) {
    "1" {
        Write-Host "Starting emulator with hardware acceleration..." -ForegroundColor Green
        Start-Process "C:\Users\Spira\AppData\Local\Android\Sdk\emulator\emulator.exe" -ArgumentList "-avd","Medium_Phone_API_36.1"
    }
    "2" {
        Write-Host "Starting emulator with software graphics..." -ForegroundColor Green
        Start-Process "C:\Users\Spira\AppData\Local\Android\Sdk\emulator\emulator.exe" -ArgumentList "-avd","Medium_Phone_API_36.1","-gpu","swiftshader_indirect","-no-snapshot-load"
    }
    "3" {
        Write-Host ""
        Write-Host "📱 Using Physical Android Device:" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "1. Enable Developer Options on your phone:" -ForegroundColor White
        Write-Host "   Settings → About Phone → Tap 'Build Number' 7 times" -ForegroundColor Gray
        Write-Host ""
        Write-Host "2. Enable USB Debugging:" -ForegroundColor White
        Write-Host "   Settings → Developer Options → USB Debugging (ON)" -ForegroundColor Gray
        Write-Host ""
        Write-Host "3. Connect phone via USB" -ForegroundColor White
        Write-Host ""
        Write-Host "4. Check connection:" -ForegroundColor White
        Write-Host "   adb devices" -ForegroundColor Gray
        Write-Host ""
        Write-Host "5. Run the app:" -ForegroundColor White
        Write-Host "   npm run android" -ForegroundColor Gray
        Write-Host ""
        return
    }
    "4" {
        Write-Host "Opening Android Studio..." -ForegroundColor Green
        Start-Process "C:\Program Files\Android\Android Studio\bin\studio64.exe"
        Write-Host ""
        Write-Host "In Android Studio:" -ForegroundColor Yellow
        Write-Host "1. Click 'More Actions' → 'Virtual Device Manager'" -ForegroundColor White
        Write-Host "2. Click ▶ (Play) next to your emulator" -ForegroundColor White
        Write-Host "3. Wait for it to boot" -ForegroundColor White
        Write-Host "4. Then run: npm run android" -ForegroundColor White
        return
    }
    default {
        Write-Host "Invalid choice" -ForegroundColor Red
        return
    }
}

Write-Host ""
Write-Host "⏳ Emulator is starting..." -ForegroundColor Yellow
Write-Host "   This takes 30-60 seconds on first boot" -ForegroundColor Gray
Write-Host ""
Write-Host "To check status, run:" -ForegroundColor White
Write-Host "   adb devices" -ForegroundColor Gray
Write-Host ""
Write-Host "When you see 'emulator-5554    device', run:" -ForegroundColor White
Write-Host "   npm run android" -ForegroundColor Gray
