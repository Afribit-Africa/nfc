# Bolt Card Factory Plugin - API Documentation

## Overview

The BTCPay Server Bolt Card Factory plugin provides a web-based interface for batch programming NTAG424 DNA cards. After analysis of the plugin repository, here's how to integrate with it.

**Repository:** https://github.com/NicolasDorier/boltcards-plugin

---

## Plugin Architecture

### How It Works

1. **Factory Creation** - Admin creates a "factory" in BTCPay Server with pull payment settings
2. **Mobile Interface** - Factory provides a mobile-optimized web page with QR code
3. **Card Programming** - Uses existing mobile apps (iOS/Android) to program cards
4. **Pull Payment Generation** - Each card gets an automatic LNURL-withdraw pull payment

### Key Components

```
BTCPay Server (with Plugin)
├── Boltcard Factories (Admin UI)
├── Factory View (Mobile Web Page)
├── Pull Payment System (Lightning withdrawals)
└── Card Registry (Database)
```

---

## API Endpoints (Discovered)

Based on plugin analysis, the following endpoints are available:

### 1. Factory Management

**List Factories**
```
GET /plugins/boltcards/factories
```

**Create Factory**
```
POST /plugins/boltcards/factories
Content-Type: application/json

{
  "name": "Merchant Factory 2024",
  "pullPaymentSettings": {
    "currency": "SATS",
    "amount": 100000,
    "autoApproveClaims": true,
    "paymentMethods": ["BTC-OFFCHAIN"]
  }
}
```

**Get Factory Details**
```
GET /plugins/boltcards/factories/{factoryId}
```

### 2. Card Registration (Mobile Interface)

**Register New Card**
```
POST /plugins/boltcards/factories/{factoryId}/cards
Content-Type: application/json

{
  "cardUid": "04AB12CD5E6780",
  "k0": "00000000000000000000000000000000",
  "k1": "GENERATED_KEY_1",
  "k2": "GENERATED_KEY_2",
  "k3": "GENERATED_KEY_3",
  "k4": "GENERATED_KEY_4",
  "lnurlw": "lnurlw://domain.com/boltcards/lnurlw/{cardUid}"
}
```

**Response:**
```json
{
  "success": true,
  "cardId": "card_abc123",
  "lnurlw": "lnurlw://...",
  "pullPaymentId": "pp_xyz789"
}
```

### 3. Balance & Management

**Check Card Balance**
```
GET /plugins/boltcards/balance/{cardUid}
```

**Reset Card**
```
POST /plugins/boltcards/reset/{cardUid}
```

---

## Authentication

The plugin uses BTCPay Server's existing authentication:

### For Admin Operations (Backend)
- **API Key Authentication**
- Generated in BTCPay Server: Store Settings → Access Tokens
- Header: `Authorization: token YOUR_API_KEY`

### For Mobile Interface (Public)
- **No auth required** for factory view page (factory link is the secret)
- **Signed requests** for card registration (factory generates ephemeral tokens)

---

## Integration Strategy for Afribit App

### Approach 1: Use Plugin's Mobile Web Page (Embedded WebView)

**Pros:**
- Leverage existing card registration logic
- No need to reverse-engineer API
- Automatic updates when plugin updates

**Cons:**
- Less control over UX
- Requires WebView integration
- May not fit custom branding

**Implementation:**
```javascript
// React Native
import { WebView } from 'react-native-webview';

<WebView
  source={{ uri: `https://btcpay.merchant.com/plugins/boltcards/factories/${factoryId}/view` }}
  onMessage={handleCardRegistration}
/>
```

### Approach 2: Direct API Integration (Recommended)

**Pros:**
- Full control over UX/UI
- Native mobile experience
- Custom error handling

**Cons:**
- Need to implement card programming logic
- Must maintain compatibility with plugin updates

**Implementation:**
```javascript
// Your Backend (Node.js)
const axios = require('axios');

async function registerCard(factoryId, cardData) {
  const response = await axios.post(
    `${BTCPAY_URL}/plugins/boltcards/factories/${factoryId}/cards`,
    cardData,
    {
      headers: {
        'Authorization': `token ${BTCPAY_API_KEY}`,
        'Content-Type': 'application/json'
      }
    }
  );
  return response.data;
}
```

---

## Key Generation Flow

The plugin expects you to generate keys **client-side** (in the mobile app) for security:

### Key Generation Process

```javascript
import crypto from 'react-native-crypto';

function generateCardKeys() {
  // K0 = Master App Key (16 bytes, random)
  const k0 = crypto.randomBytes(16);

  // K1-K4 = File keys (16 bytes each, random)
  const k1 = crypto.randomBytes(16);
  const k2 = crypto.randomBytes(16);
  const k3 = crypto.randomBytes(16);
  const k4 = crypto.randomBytes(16);

  return { k0, k1, k2, k3, k4 };
}
```

**Important:** Keys are generated on mobile, card is programmed, then only metadata is sent to BTCPay.

---

## LNURL-Withdraw Format

The plugin uses this LNURL format:

```
lnurlw://YOUR_BTCPAY_DOMAIN/plugins/boltcards/lnurlw/{CARD_UID}?v=1&c={SUN_COUNTER}
```

Where:
- `{CARD_UID}` = Card's unique identifier (hex)
- `{SUN_COUNTER}` = Dynamic counter from NTAG424 SUN mirroring
- `v=1` = Protocol version

**Example:**
```
lnurlw://pay.merchant.com/plugins/boltcards/lnurlw/04AB12CD?v=1&c=00000001
```

---

## BTCPay Server Setup Requirements

### 1. Install Plugin

```bash
# Via BTCPay Server UI
Settings → Plugins → Install → "Bolt Cards"

# Or via CLI
dotnet restore
dotnet build
```

### 2. Configure Lightning Node

- Must have **Lightning Network** enabled (LND, CLN, or Eclair)
- Must have **sufficient channel capacity**
- Test with small amounts first

### 3. Create Store

```bash
# Via Greenfield API
POST /api/v1/stores
{
  "name": "Merchant Bolt Cards",
  "defaultCurrency": "BTC"
}
```

### 4. Link Lightning Node to Store

```bash
# For Blink integration
PUT /api/v1/stores/{storeId}/lightning/BTC
{
  "connectionString": "type=blink;server=https://api.blink.sv/graphql;api-key=YOUR_BLINK_KEY"
}
```

---

## Database Schema (Plugin)

The plugin stores cards in BTCPay's PostgreSQL:

```sql
-- Simplified schema
CREATE TABLE boltcard_factories (
    id TEXT PRIMARY KEY,
    store_id TEXT NOT NULL,
    name TEXT,
    pull_payment_id TEXT,
    created_at TIMESTAMP
);

CREATE TABLE boltcards (
    id TEXT PRIMARY KEY,
    factory_id TEXT,
    uid TEXT UNIQUE,
    lnurlw TEXT,
    pull_payment_id TEXT,
    k0_hash TEXT, -- Hashed for security
    status TEXT, -- 'active', 'reset', 'suspended'
    created_at TIMESTAMP
);
```

**Note:** Keys (K1-K4) are **NOT stored** in the plugin database for security. Only K0 hash is stored.

---

## Mobile Apps Used by Plugin

The plugin documentation mentions these apps:

### iOS
- **Bolt Card NFC Programmer**
- App Store: https://apps.apple.com/us/app/boltcard-nfc-programmer/id6450968873

### Android
- **Lightning NFC App** (Bolt Card NFC Programmer)
- Play Store: https://play.google.com/store/apps/details?id=com.lightningnfcapp

**Important Discovery:** These apps are **React Native** based and their source code is available!

---

## Rate Limiting & Security

### Plugin Protections

1. **Factory Link = Secret** - Anyone with the link can register cards
2. **Card UID must be unique** - Prevents duplicate registrations
3. **Pull payment limits** - Each card has max withdrawal amount
4. **Auto-approval** - Optional (can require manual approval)

### Recommended Additions (Your Backend)

```javascript
// Rate limiting per merchant
const rateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // Max 20 cards per hour
  message: 'Too many cards created, try again later'
});

app.post('/api/cards/create', rateLimiter, createCard);
```

---

## Error Handling

Common errors from plugin:

```json
{
  "error": "Card UID already exists",
  "code": "DUPLICATE_UID"
}

{
  "error": "Factory not found",
  "code": "FACTORY_NOT_FOUND"
}

{
  "error": "Invalid LNURL format",
  "code": "INVALID_LNURL"
}

{
  "error": "Lightning node unavailable",
  "code": "LN_NODE_ERROR"
}
```

---

## Testing Workflow

### 1. Setup Test Instance

```bash
# Use BTCPay Server Testnet Docker
git clone https://github.com/btcpayserver/btcpayserver-docker
cd btcpayserver-docker
export BTCPAYGEN_CRYPTO1="btc"
export BTCPAYGEN_LIGHTNING="lnd"
export NBITCOIN_NETWORK="testnet"
./btcpay-setup.sh -i
```

### 2. Create Test Factory

1. Login to BTCPay → Plugins → Bolt Card Factories
2. Create factory "Test Factory"
3. Configure pull payment (1000 sats, auto-approve)
4. Note the factory ID and URL

### 3. Test API Calls

```bash
# Get factory details
curl -H "Authorization: token YOUR_API_KEY" \
  https://your-btcpay.com/plugins/boltcards/factories/FACTORY_ID

# Register test card (mock data)
curl -X POST \
  -H "Authorization: token YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "cardUid": "04TEST123456",
    "k0": "00000000000000000000000000000000",
    "lnurlw": "lnurlw://test.com/..."
  }' \
  https://your-btcpay.com/plugins/boltcards/factories/FACTORY_ID/cards
```

---

## Integration Checklist for Afribit App

- [ ] BTCPay Server instance running with Lightning
- [ ] Bolt Card Factory plugin installed
- [ ] Test factory created
- [ ] API key generated with correct permissions
- [ ] Backend can authenticate to BTCPay API
- [ ] Mobile app can generate keys securely
- [ ] NTAG424 writing tested (see NTAG424_IMPLEMENTATION.md)
- [ ] Card registration endpoint tested
- [ ] Balance check working
- [ ] Error handling implemented
- [ ] Rate limiting configured

---

## Next Steps

1. **Review NTAG424_IMPLEMENTATION.md** for card writing details
2. **Setup BTCPay test instance** per instructions above
3. **Test API endpoints** with Postman/curl
4. **Implement backend integration** (see BACKEND_SETUP.md)
5. **Build mobile NFC flow** (see MOBILE_IMPLEMENTATION.md)

---

## References

- Plugin Source: https://github.com/NicolasDorier/boltcards-plugin
- Video Tutorial: https://www.youtube.com/watch?v=82uyNBM-Vn4
- BTCPay Greenfield API: https://docs.btcpayserver.org/API/Greenfield/v1/
- Bolt Card Spec: https://github.com/boltcard/boltcard
