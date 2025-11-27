# Afribit NFC Setup App - Complete Setup Guide

This guide walks you through setting up the complete Afribit NFC Setup App from scratch.

## 📋 Prerequisites

### System Requirements
- **Node.js 18+** - [Download](https://nodejs.org/)
- **Git** - [Download](https://git-scm.com/)

### For Mobile Development (React Native)
- **Android Studio** - [Download](https://developer.android.com/studio)
- **Xcode** (macOS only for iOS) - Install from App Store

### Services
- **Render.com Account** - For PostgreSQL database (free tier)
- **BTCPay Server** - Running instance with API access
- **Blink Account** - With API key for Lightning payments

---

## 🗄️ Step 1: Database Setup (Render.com)

### 1.1 Create PostgreSQL Database

1. Go to [Render.com](https://render.com/)
2. Click **"New +"** → **"PostgreSQL"**
3. Configure:
   - **Name**: `afribit-nfc`
   - **Database**: `afribit_nfc`
   - **User**: `afribit_nfc_user`
   - **Region**: Choose closest to your users
   - **Plan**: Free (256MB RAM, 1GB storage, 90 days)
4. Click **"Create Database"**
5. Wait for provisioning (~2-3 minutes)
6. Copy the **External Database URL** (starts with `postgresql://`)

### 1.2 Add SSL Requirement

Append `?sslmode=require` to your database URL:
```
postgresql://user:password@host/database?sslmode=require
```

---

## 🔧 Step 2: Backend Setup

### 2.1 Install Dependencies

```bash
cd backend
npm install
```

### 2.2 Configure Environment

Create `.env` file:

```bash
# Server
PORT=3001
NODE_ENV=development

# Database (from Render.com)
DATABASE_URL=postgresql://afribit_nfc_user:YOUR_PASSWORD@dpg-xxx.oregon-postgres.render.com/afribit_nfc?sslmode=require

# Security (generate these)
JWT_SECRET=your_32_byte_random_hex
ENCRYPTION_KEY=your_32_byte_random_hex

# BTCPay Server
BTCPAY_URL=https://your-btcpay-instance.com

# Blink API
BLINK_API_URL=https://api.blink.sv/graphql
```

### 2.3 Generate Security Keys

Run in PowerShell:
```powershell
# Generate JWT_SECRET
$bytes = New-Object byte[] 32
[System.Security.Cryptography.RandomNumberGenerator]::Fill($bytes)
Write-Host "JWT_SECRET=$([System.BitConverter]::ToString($bytes).Replace('-','').ToLower())"

# Generate ENCRYPTION_KEY
$bytes = New-Object byte[] 32
[System.Security.Cryptography.RandomNumberGenerator]::Fill($bytes)
Write-Host "ENCRYPTION_KEY=$([System.BitConverter]::ToString($bytes).Replace('-','').ToLower())"
```

### 2.4 Run Database Migration

```bash
npm run migrate
```

Expected output:
```
✅ Database connection established successfully
✅ Database models synchronized
✅ Migration completed successfully!
```

### 2.5 Start Backend Server

```bash
npm run dev
```

Server should start on `http://localhost:3001`

### 2.6 Test Backend

```bash
# Test health endpoint
curl http://localhost:3001/health
# Expected: {"status":"ok"}
```

---

## 📱 Step 3: Mobile App Setup

### 3.1 Install Dependencies

```bash
cd mobile
npm install
```

### 3.2 Configure API Endpoint

Edit `src/config/constants.ts`:

```typescript
export const API_BASE_URL = __DEV__
  ? 'http://10.0.2.2:3001/api'  // Android emulator
  : 'https://your-production-api.com/api';
```

**Note**: Use these IPs for testing:
- Android Emulator: `10.0.2.2:3001`
- iOS Simulator: `localhost:3001`
- Physical Device: `192.168.x.x:3001` (your computer's local IP)

### 3.3 Android Setup

1. **Install Android Studio**
2. **Open Android SDK Manager**:
   - Tools → SDK Manager
   - Install Android 13 (API 33)
3. **Create Virtual Device** (or connect physical device):
   - Tools → Device Manager → Create Device
   - Choose Pixel 6
   - Select Android 13 system image
4. **Enable NFC** on physical device:
   - Settings → Connected devices → Connection preferences → NFC

### 3.4 Run Mobile App

#### Android
```bash
npm run android
```

#### iOS (macOS only)
```bash
cd ios && pod install && cd ..
npm run ios
```

---

## 🔐 Step 4: BTCPay Server Configuration

### 4.1 Create API Key

1. Log in to your BTCPay Server
2. Go to **Account** → **Manage Account** → **API Keys**
3. Click **"Generate Key"**
4. Set permissions:
   - ✅ `btcpay.store.canmodifystoresettings`
   - ✅ `btcpay.store.canviewstoresettings`
   - ✅ `btcpay.user.canviewprofile`
5. Click **"Authorize"**
6. Copy the API key

### 4.2 Get Store ID

1. Go to **Stores** → Select your store
2. Copy Store ID from URL: `/stores/{STORE_ID}/...`

---

## ⚡ Step 5: Blink API Configuration

### 5.1 Get API Key

1. Log in to [Blink Dashboard](https://dashboard.blink.sv/)
2. Go to **API Keys**
3. Create new API key with permissions:
   - Read wallet balances
   - Create invoices
4. Copy API key (starts with `blink_`)

### 5.2 Get Wallet IDs

```bash
# Test Blink API
node backend/test-blink.js YOUR_BLINK_API_KEY
```

Copy the wallet IDs from output.

---

## 🧪 Step 6: Test Complete Flow

### 6.1 Register Merchant Account

In mobile app:
1. Open app
2. Tap **"Register"**
3. Enter email and password (min 8 chars)
4. Tap **"Register"**

### 6.2 Configure Backend APIs

Use backend API directly:

```bash
# Login to get token
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"your@email.com","password":"yourpassword"}'

# Save the token from response

# Configure BTCPay
curl -X POST http://localhost:3001/api/merchant/configure-btcpay \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "btcpayStoreId": "YOUR_STORE_ID",
    "btcpayApiKey": "YOUR_BTCPAY_API_KEY"
  }'

# Configure Blink
curl -X POST http://localhost:3001/api/merchant/configure-blink \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"blinkApiKey": "YOUR_BLINK_API_KEY"}'
```

### 6.3 Test Card Registration

1. In mobile app, tap **"Add Card"**
2. Tap **"Scan Card"**
3. Hold NFC card near phone
4. Confirm registration
5. Hold card near phone again to write LNURL
6. Done! Card is ready

---

## 🚀 Step 7: Production Deployment

### 7.1 Deploy Backend to Render.com

1. Create **Web Service** on Render
2. Connect your GitHub repo
3. Configure:
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Environment Variables**: Copy from `.env`
4. Deploy

### 7.2 Update Mobile App API URL

Edit `src/config/constants.ts`:
```typescript
export const API_BASE_URL = 'https://your-app.onrender.com/api';
```

### 7.3 Build Mobile Apps

#### Android APK
```bash
cd android
./gradlew assembleRelease
```
APK location: `android/app/build/outputs/apk/release/app-release.apk`

#### iOS (requires Apple Developer account)
```bash
cd ios
xcodebuild -workspace AfribitNFC.xcworkspace -scheme AfribitNFC -configuration Release
```

---

## 📝 Troubleshooting

### Backend Issues

**Database connection fails**:
- Verify SSL mode: `?sslmode=require` in DATABASE_URL
- Check Render database is not sleeping (free tier)

**Port 3000/3001 in use**:
```powershell
# Find process using port
Get-NetTCPConnection -LocalPort 3001 | Select-Object OwningProcess
# Kill process
Stop-Process -Id PROCESS_ID -Force
```

### Mobile App Issues

**NFC not working**:
- Enable NFC in device settings
- Use physical device (emulator doesn't support NFC)
- Check Android permissions in AndroidManifest.xml

**Cannot connect to backend**:
- Android emulator: Use `10.0.2.2` not `localhost`
- Physical device: Use computer's LAN IP
- Check firewall allows port 3001

**Dependencies fail to install**:
```bash
# Clear cache and reinstall
rm -rf node_modules
npm cache clean --force
npm install
```

---

## 🎯 Quick Start Checklist

- [ ] Node.js 18+ installed
- [ ] PostgreSQL database created on Render.com
- [ ] Backend dependencies installed (`npm install`)
- [ ] `.env` file configured with all keys
- [ ] Database migration completed (`npm run migrate`)
- [ ] Backend server running (`npm run dev`)
- [ ] Mobile dependencies installed
- [ ] API endpoint configured in constants.ts
- [ ] Android Studio / Xcode set up
- [ ] Mobile app running on device
- [ ] BTCPay API key created and configured
- [ ] Blink API key created and configured
- [ ] Test card registration successful

---

## 📚 Next Steps

1. **Complete NTAG424 Implementation** - Add full APDU programming
2. **Add Card Balance Screen** - Show real-time balance
3. **Implement Settings Screen** - Manage BTCPay/Blink config
4. **Add Transaction History** - Show card usage
5. **Implement Push Notifications** - Alert on card usage
6. **Add QR Code Scanner** - For BTCPay pairing
7. **Implement Biometric Auth** - Fingerprint/Face ID

---

## 🔗 Resources

- [React Native Docs](https://reactnative.dev/docs/getting-started)
- [BTCPay Server API](https://docs.btcpayserver.org/API/Greenfield/v1/)
- [Blink API Docs](https://dev.blink.sv/)
- [NTAG424 Datasheet](https://www.nxp.com/docs/en/data-sheet/NT4H2421Gx.pdf)
- [Render Docs](https://render.com/docs)

---

**Support**: For issues, check `TROUBLESHOOTING.md` or open a GitHub issue.

**Status**: Production Ready (with simple NDEF writing) ✅
