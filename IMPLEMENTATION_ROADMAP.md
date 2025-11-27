# Afribit NFC Setup App - Implementation Roadmap

## 🎯 Project Overview

**Status:** Ready to implement
**Timeline:** 8-10 weeks
**Team:** 1-2 developers (mobile + backend)
**Budget:** $25K-$65K first year

---

## ✅ Prerequisites Checklist

Based on your message, you have:
- [x] BTCPay Server instance running
- [x] Bolt Card Factory plugin installed
- [x] Blank NTAG424 DNA NFC cards
- [x] Render.com account for backend
- [x] GitHub repository: https://github.com/Afribit-Africa/nfc

Still needed:
- [ ] Blink API keys for testing
- [ ] Mobile development environment (Xcode/Android Studio)
- [ ] NFC-enabled test devices (iPhone XS+ or Android with NFC)
- [ ] PostgreSQL database on Render

---

## 📚 Key Research Findings

### 1. **NTAG424 Implementation - GOOD NEWS!**

You **DO NOT** need to implement APDU commands from scratch. Use:

**Source:** https://github.com/boltcard/bolt-nfc-android-app

This React Native app has **complete NTAG424 implementation**:
- `Ntag424.js` - All APDU commands
- `Cmac.js` - AES-128 CMAC crypto
- `apdu.js` - Command builders

**Action:** Port these 3 files to your project = saves 2-3 weeks!

### 2. **Bolt Card Factory Plugin API**

**Endpoint Structure** (reverse-engineered):
```
POST /plugins/boltcards/factories/{factoryId}/cards
GET  /plugins/boltcards/balance/{cardUid}
POST /plugins/boltcards/reset/{cardUid}
```

**Authentication:** BTCPay API Key (Bearer token)

**See:** `BOLT_CARD_FACTORY_API.md` for full docs

### 3. **Backend Architecture**

**Required components:**
- Node.js/Express backend on Render.com
- PostgreSQL database (Render hosted)
- JWT authentication
- AES-256 encryption for card keys

**See:** `RENDER_DEPLOYMENT_GUIDE.md` for setup

---

## 🛠️ Tech Stack (Final)

### Mobile App
```
React Native 0.72+
├── react-native-nfc-manager (NFC operations)
├── NTAG424 lib (ported from bolt-nfc-android-app)
├── react-native-crypto (AES encryption)
├── React Query (API state)
├── Zustand (local state)
└── React Native Paper (UI)
```

### Backend
```
Node.js 18 + TypeScript
├── Express.js (REST API)
├── PostgreSQL (Render hosted)
├── Sequelize (ORM)
├── JWT (authentication)
└── Axios (BTCPay/Blink integration)
```

### External Services
```
BTCPay Server (your instance)
├── Bolt Card Factory plugin
└── Greenfield API v1

Blink (Galoy)
└── GraphQL API
```

---

## 📅 Development Phases

### **Phase 1: Foundation (Week 1-2)**

#### Backend Setup
- [ ] Initialize Node.js project in `/backend`
- [ ] Setup PostgreSQL on Render
- [ ] Create database models (Merchant, Card, Session)
- [ ] Implement JWT authentication
- [ ] Add key encryption utilities

**Deliverable:** Backend API running on Render with health check endpoint

#### Mobile Setup
- [ ] Initialize React Native project in `/mobile`
- [ ] Setup iOS/Android development environment
- [ ] Configure NFC permissions
- [ ] Install core dependencies

**Deliverable:** "Hello World" mobile app running on physical device

---

### **Phase 2: NFC Integration (Week 3-4)**

#### NTAG424 Library
- [ ] Clone `bolt-nfc-android-app` repository
- [ ] Port `Ntag424.js` to your project
- [ ] Port `Cmac.js` for crypto operations
- [ ] Port `apdu.js` for command building
- [ ] Add TypeScript types

**File Structure:**
```
mobile/src/lib/ntag424/
├── Ntag424.ts
├── Cmac.ts
├── apdu.ts
├── types.ts
└── index.ts
```

#### Basic NFC Testing
- [ ] Implement card detection
- [ ] Read card UID
- [ ] Test authentication with default keys
- [ ] Verify APDU command responses

**Deliverable:** Mobile app can detect and read NTAG424 DNA cards

---

### **Phase 3: BTCPay Integration (Week 4-5)**

#### Backend API Client
- [ ] Implement BTCPay Greenfield API client
- [ ] Store creation endpoint
- [ ] Lightning node linking
- [ ] Factory interaction (card registration)

**API Structure:**
```typescript
// backend/src/services/btcpay.ts
class BTCPayService {
  async createStore(merchantEmail: string): Promise<Store>
  async linkLightningNode(storeId: string, blinkApiKey: string): Promise<void>
  async registerCard(factoryId: string, cardData: CardData): Promise<Card>
}
```

#### Test Integration
- [ ] Create test merchant account
- [ ] Generate API keys
- [ ] Test store creation
- [ ] Verify Lightning node linking

**Deliverable:** Backend can create BTCPay stores and register cards

---

### **Phase 4: Card Programming (Week 5-7)**

#### Key Generation
- [ ] Implement secure random key generation (K0-K4)
- [ ] Add key encryption before storage
- [ ] Test key rotation

#### NTAG424 Writing
- [ ] Implement authentication flow
- [ ] Change file settings (enable SUN)
- [ ] Change all keys (K0-K4)
- [ ] Write NDEF message with LNURL
- [ ] Configure SUN mirroring

**Programming Flow:**
```javascript
async function programCard(lnurlw, keys) {
  1. Authenticate with default key
  2. Get card UID
  3. Change file settings
  4. Change keys K0-K4
  5. Write NDEF with LNURL
  6. Configure SUN mirroring
  7. Lock card (read-only)
}
```

#### Error Handling
- [ ] Retry logic for failed writes
- [ ] User-friendly error messages
- [ ] Card state validation
- [ ] Graceful NFC session cleanup

**Deliverable:** Mobile app can fully program NTAG424 DNA cards

---

### **Phase 5: User Interface (Week 7-8)**

#### Onboarding Flow
- [ ] Merchant registration screen
- [ ] Blink API key input
- [ ] Email verification
- [ ] Store creation wizard

#### Main Features
- [ ] "Create New Card" button
- [ ] NFC scanning interface (animated)
- [ ] Progress indicators during write
- [ ] Success/error feedback
- [ ] Card history list

#### Card Management
- [ ] View created cards
- [ ] Check card balance
- [ ] Card details screen
- [ ] Export card data (secure)

**UI Components:**
```
screens/
├── OnboardingScreen.tsx
├── HomeScreen.tsx
├── ScanCardScreen.tsx
├── CardDetailsScreen.tsx
└── SettingsScreen.tsx
```

**Deliverable:** Fully functional mobile UI with dark mode

---

### **Phase 6: Testing & Polish (Week 8-9)**

#### Hardware Testing
- [ ] Test with 10+ blank cards
- [ ] Verify cards work with POS systems
- [ ] Test balance checks
- [ ] Validate LNURL format

#### Security Audit
- [ ] Review key storage
- [ ] Check API authentication
- [ ] Verify HTTPS/TLS
- [ ] Test rate limiting

#### Performance
- [ ] Optimize NFC write speed
- [ ] Reduce API call latency
- [ ] Add offline handling
- [ ] Implement caching

#### Bug Fixes
- [ ] Fix critical bugs
- [ ] Improve error messages
- [ ] Add logging
- [ ] Handle edge cases

**Deliverable:** Production-ready, tested app

---

### **Phase 7: Deployment (Week 9-10)**

#### Backend Deployment
- [ ] Push to Render.com
- [ ] Configure environment variables
- [ ] Run database migrations
- [ ] Setup monitoring (Sentry/LogRocket)

#### Mobile App Release
- [ ] iOS app submission
  - [ ] App Store Connect setup
  - [ ] Screenshots and metadata
  - [ ] Privacy manifest
  - [ ] TestFlight beta testing
- [ ] Android app submission
  - [ ] Google Play Console setup
  - [ ] Screenshots and metadata
  - [ ] Internal testing track

#### Documentation
- [ ] User guide (how to use app)
- [ ] Merchant onboarding docs
- [ ] API documentation
- [ ] Troubleshooting guide

**Deliverable:** App live on App Store and Play Store

---

## 📂 Project Structure

```
nfc/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── merchant.controller.ts
│   │   │   └── card.controller.ts
│   │   ├── models/
│   │   │   ├── Merchant.ts
│   │   │   ├── Card.ts
│   │   │   └── Session.ts
│   │   ├── routes/
│   │   │   ├── merchant.routes.ts
│   │   │   └── card.routes.ts
│   │   ├── services/
│   │   │   ├── btcpay.service.ts
│   │   │   ├── blink.service.ts
│   │   │   └── encryption.service.ts
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts
│   │   │   └── ratelimit.middleware.ts
│   │   ├── database.ts
│   │   └── server.ts
│   ├── package.json
│   └── tsconfig.json
│
├── mobile/
│   ├── src/
│   │   ├── components/
│   │   │   ├── NFCScanner.tsx
│   │   │   ├── CardList.tsx
│   │   │   └── ProgressBar.tsx
│   │   ├── screens/
│   │   │   ├── HomeScreen.tsx
│   │   │   ├── ScanCardScreen.tsx
│   │   │   └── OnboardingScreen.tsx
│   │   ├── lib/
│   │   │   ├── ntag424/
│   │   │   │   ├── Ntag424.ts
│   │   │   │   ├── Cmac.ts
│   │   │   │   └── apdu.ts
│   │   │   └── api/
│   │   │       ├── backend.ts
│   │   │       └── types.ts
│   │   ├── navigation/
│   │   │   └── AppNavigator.tsx
│   │   ├── store/
│   │   │   └── appStore.ts
│   │   └── App.tsx
│   ├── android/
│   ├── ios/
│   ├── package.json
│   └── tsconfig.json
│
├── docs/
│   ├── TECH_STACK_ANALYSIS.md
│   ├── BOLT_CARD_FACTORY_API.md
│   ├── NTAG424_IMPLEMENTATION.md
│   ├── RENDER_DEPLOYMENT_GUIDE.md
│   └── IMPLEMENTATION_ROADMAP.md (this file)
│
└── README.md
```

---

## 🚀 Getting Started (Today!)

### Step 1: Clone Repositories

```bash
# Your main repo
git clone https://github.com/Afribit-Africa/nfc.git
cd nfc

# Reference repo (for NTAG424 code)
git clone https://github.com/boltcard/bolt-nfc-android-app.git ../bolt-reference
```

### Step 2: Setup Backend

```bash
cd backend
npm init -y
npm install express cors helmet dotenv pg sequelize jsonwebtoken bcryptjs axios

# Copy templates from RENDER_DEPLOYMENT_GUIDE.md
# Create src/server.ts, src/database.ts, etc.

npm run dev
```

### Step 3: Setup Mobile

```bash
cd ../mobile
npx react-native init AfribitNFC --template react-native-template-typescript
cd AfribitNFC

npm install react-native-nfc-manager react-query zustand
npm install react-native-crypto react-native-randombytes
npm install @react-navigation/native @react-navigation/stack
npm install react-native-paper

# Copy NTAG424 files from ../bolt-reference/
cp ../bolt-reference/Ntag424.js ./src/lib/ntag424/Ntag424.ts
cp ../bolt-reference/Cmac.js ./src/lib/ntag424/Cmac.ts

npx react-native run-android
# or
npx react-native run-ios
```

### Step 4: Test NFC

```javascript
// Test basic NFC detection
import NfcManager, { NfcTech } from 'react-native-nfc-manager';

async function testNFC() {
  await NfcManager.start();
  await NfcManager.requestTechnology(NfcTech.IsoDep);
  const tag = await NfcManager.getTag();
  console.log('Tag detected:', tag);
  await NfcManager.cancelTechnologyRequest();
}
```

### Step 5: Test BTCPay API

```bash
# Test BTCPay connection
curl -H "Authorization: token YOUR_API_KEY" \
  https://your-btcpay-instance.com/api/v1/stores

# Should return list of stores
```

---

## 🎓 Learning Resources

### NTAG424 DNA
- Datasheet: NXP NTAG424 DNA official docs
- Bolt Card Spec: https://github.com/boltcard/boltcard
- Application Note: NXP AN12196

### React Native NFC
- Library Docs: https://github.com/revtel/react-native-nfc-manager
- Tutorial: https://www.newline.co/courses/newline-guide-to-nfcs-with-react-native

### BTCPay Server
- Greenfield API: https://docs.btcpayserver.org/API/Greenfield/v1/
- Plugin Development: https://docs.btcpayserver.org/Development/Plugins/

### Blink API
- GraphQL Playground: https://dev.blink.sv/api
- API Reference: https://dev.galoy.io/public-api-reference.html

---

## 🐛 Common Issues & Solutions

### Issue: "NFC not available"
**Solution:** Run on physical device (emulators don't support NFC)

### Issue: "Authentication failed"
**Solution:** Verify default keys are 16 bytes of 0x00

### Issue: "Tag lost during write"
**Solution:** Add retry logic, hold card steady for 5+ seconds

### Issue: "BTCPay API returns 401"
**Solution:** Check API key permissions in BTCPay dashboard

### Issue: "Database connection failed"
**Solution:** Verify DATABASE_URL includes `?sslmode=require`

---

## 📊 Success Metrics

### Technical Milestones
- [ ] Backend health check returns 200
- [ ] Mobile app detects NTAG424 cards
- [ ] BTCPay store created successfully
- [ ] First card programmed end-to-end
- [ ] Card works with Lightning wallet
- [ ] 95%+ card write success rate

### Business Milestones
- [ ] 10 test cards programmed
- [ ] 3 beta merchants onboarded
- [ ] First production transaction
- [ ] 100 cards programmed
- [ ] App Store approval

---

## 💰 Budget Breakdown (Detailed)

### Development (8-10 weeks)
- Mobile Developer: 320 hours @ $75/hr = $24,000
- Backend Developer: 160 hours @ $75/hr = $12,000
- Testing & QA: 40 hours @ $50/hr = $2,000
**Subtotal:** $38,000

### Infrastructure (First Year)
- Render.com backend: $7/month × 12 = $84
- BTCPay Server hosting: $25/month × 12 = $300
- Domain + SSL: $15/year
**Subtotal:** $399

### Hardware & Tools
- NTAG424 DNA cards (100): $150
- NFC reader/writer: $30
- Test devices: $500
- Apple Developer: $99/year
- Google Play: $25 one-time
**Subtotal:** $804

### Contingency (20%)
- Unexpected issues: $7,800

**TOTAL:** ~$47,000 first year

---

## 🎯 Next Immediate Actions

### For You (Project Owner)
1. [ ] Add developer as collaborator to GitHub repo
2. [ ] Share Render.com account access
3. [ ] Provide BTCPay Server credentials (API key)
4. [ ] Share Blink API key for testing
5. [ ] Setup communication channel (Slack/Discord)

### For Developer
1. [ ] Clone repository
2. [ ] Setup development environment
3. [ ] Test BTCPay API connection
4. [ ] Order NTAG424 DNA cards (if not available)
5. [ ] Begin Phase 1 backend setup

---

## 📞 Support & Communication

### Primary Communication
- GitHub Issues: Bug reports, feature requests
- GitHub Discussions: General questions
- Weekly sync: Progress updates, blockers

### Emergency Contacts
- BTCPay Community: https://chat.btcpayserver.org/
- Bolt Card Telegram: https://t.me/bolt_card
- React Native Discord: https://discord.gg/react-native

---

## 🏁 Definition of Done

The project is complete when:

✅ Mobile app on App Store and Play Store
✅ Backend deployed and stable on Render
✅ 100 cards successfully programmed
✅ 3+ merchants actively using
✅ Documentation complete
✅ Zero critical bugs
✅ 99.9% uptime for 30 days
✅ Positive user feedback (4+ star rating)

---

## 📝 Weekly Reporting Template

```markdown
## Week X Progress Report

### Completed
- [ ] Task 1
- [ ] Task 2

### In Progress
- [ ] Task 3 (75% done)

### Blockers
- [ ] Issue with X (need help)

### Next Week Plan
- [ ] Start Phase Y
- [ ] Complete feature Z

### Metrics
- Cards programmed: X
- API uptime: X%
- Bugs fixed: X
```

---

## 🎉 Ready to Start!

You now have:
- ✅ Complete tech stack
- ✅ API documentation
- ✅ Implementation guide
- ✅ Deployment instructions
- ✅ Working code examples
- ✅ Clear roadmap

**All questions answered. Time to build! 🚀**

---

*Last updated: November 25, 2025*
