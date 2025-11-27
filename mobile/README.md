# Afribit NFC Setup App

React Native mobile application for programming Bitcoin Bolt Cards (NTAG424 DNA) for Afribit merchants.

## 🚀 Features

- **NFC Card Scanning** - Read NTAG424 DNA card UIDs
- **Secure Card Registration** - Register cards with backend via BTCPay
- **LNURL Writing** - Program LNURL-withdraw links to NFC cards
- **Card Management** - View and manage all registered cards
- **Balance Tracking** - Check card balances via BTCPay

## 📱 Tech Stack

- **React Native 0.72.6** - Cross-platform mobile framework
- **TypeScript** - Type-safe development
- **React Navigation** - Navigation library
- **react-native-nfc-manager** - NFC functionality
- **Axios** - HTTP client for API calls
- **AsyncStorage** - Local data persistence

## 🛠️ Setup Instructions

### Prerequisites

- Node.js 18+
- React Native development environment
- Android Studio (for Android)
- Xcode (for iOS)

### Installation

```bash
cd mobile
npm install

# iOS only
cd ios && pod install && cd ..
```

### Configuration

Update API endpoint in `src/config/constants.ts`:

```typescript
export const API_BASE_URL = 'http://your-backend-url:3001/api';
```

### Running the App

#### Android
```bash
npm run android
```

#### iOS
```bash
npm run ios
```

## 📂 Project Structure

```
mobile/
├── src/
│   ├── config/           # Configuration and constants
│   │   └── constants.ts  # API URLs, NFC settings
│   ├── services/         # Business logic layer
│   │   ├── api.service.ts      # Backend API client
│   │   ├── nfc.service.ts      # NFC operations
│   │   └── storage.service.ts  # Local storage
│   ├── screens/          # UI screens
│   │   ├── LoginScreen.tsx     # Authentication
│   │   ├── ScanCardScreen.tsx  # NFC scanning
│   │   └── CardListScreen.tsx  # Card management
│   ├── types/            # TypeScript definitions
│   │   └── index.ts      # Type definitions
│   └── App.tsx           # Main app component
├── android/              # Android native code
├── ios/                  # iOS native code
├── package.json          # Dependencies
└── tsconfig.json         # TypeScript config
```

## 🔐 Security Features

- JWT authentication with secure token storage
- Encrypted API key transmission
- Secure random key generation for NTAG424
- SSL/TLS for all API communications

## 📱 Screens

### 1. Login Screen
- User registration and authentication
- Secure credential storage
- Auto-login with saved tokens

### 2. Card List Screen
- View all registered cards
- Card status indicators (active, disabled, pending, failed)
- Pull-to-refresh functionality
- Navigate to scan new cards

### 3. Scan Card Screen
- NFC card detection
- UID extraction
- Automatic card registration
- LNURL writing to card

## 🎯 NFC Card Programming Flow

1. **User taps "Scan Card"**
2. **App requests NFC technology (IsoDep)**
3. **User holds card near phone**
4. **App reads card UID**
5. **Backend generates LNURL via BTCPay pull payment**
6. **App receives LNURL + random keys (k0, k1, k2)**
7. **App writes LNURL to card**
8. **Card is ready for use!**

## 🔧 API Integration

The app communicates with the backend API:

- `POST /auth/register` - Create merchant account
- `POST /auth/login` - Authenticate merchant
- `POST /cards/register` - Register new NFC card
- `GET /cards` - List all cards
- `GET /cards/:id/balance` - Get card balance
- `POST /cards/:id/disable` - Disable card

## 📋 TODO: NTAG424 Full Implementation

Current version writes simple NDEF records. Full NTAG424 DNA implementation pending:

- [ ] APDU command implementation
- [ ] AES encryption for SDM
- [ ] CMAC authentication
- [ ] File settings configuration
- [ ] Secure messaging

Reference: `NTAG424_IMPLEMENTATION.md` in project root

## 🧪 Testing

```bash
npm test
```

## 📝 Notes

- **Android**: NFC must be enabled in device settings
- **iOS**: NFC available on iPhone 7+ with iOS 13+
- **NTAG424**: Full programming requires AES crypto libraries
- **Backend**: Must be running and accessible from mobile device

## 🔗 Related Documentation

- [Backend API](../backend/README.md)
- [NTAG424 Implementation Guide](../NTAG424_IMPLEMENTATION.md)
- [BTCPay Integration](../BOLT_CARD_FACTORY_API.md)
- [Deployment Guide](../RENDER_DEPLOYMENT_GUIDE.md)

## 📄 License

MIT

---

**Status**: MVP Ready ✅ (Simple NDEF writing functional, full NTAG424 pending)
