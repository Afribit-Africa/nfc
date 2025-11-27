# 🚀 Quick Reference - Afribit NFC Backend

## Current Status

✅ **Working:**
- Backend code complete
- Dependencies installed
- Blink API verified (10,148 sats in BTC wallet!)

⚠️ **Needed:**
- PostgreSQL database URL
- BTCPay API key

---

## 📋 Quick Commands

### Test Connections
```powershell
# Test Blink (works now!)
cd d:\Desktop\nfc\backend
node test-blink.js

# Test BTCPay (needs your API key)
node test-btcpay.js YOUR_BTCPAY_API_KEY
```

### Start Backend (after database setup)
```powershell
cd d:\Desktop\nfc\backend

# Install dependencies (already done)
npm install

# Run database migration
npm run migrate

# Start development server
npm run dev

# Or build and run production
npm run build
npm start
```

### Test API Endpoints
```powershell
# Health check
curl http://localhost:3000/health

# Register account
curl -X POST http://localhost:3000/api/auth/register `
  -H "Content-Type: application/json" `
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "businessName": "Test Business"
  }'
```

---

## 🔑 Your Credentials

### ✅ Blink (Already Configured)
- **API Key:** `blink_jjUCcEhalJGoCiewaDBSjDQOyZb7sxNA4mRiH4WH5mwuM3nyzXodW0hZwojrceYT`
- **BTC Wallet:** `8b118d4f-3adb-439d-a71d-a86e832474b6`
- **USD Wallet:** `95db9b00-c6d6-4aee-bd76-44aeb23349ec`
- **Status:** ✅ Tested and working

### ✅ BTCPay Server
- **URL:** `https://pay.afribit.africa`
- **API Key:** ⚠️ **NEEDED** - See instructions below
- **Status:** ⏳ Waiting for API key

### ⚠️ Database
- **Type:** PostgreSQL (NOT MySQL)
- **URL:** ⚠️ **NEEDED** - See instructions below
- **Status:** ⏳ Not configured

---

## 📝 How to Get BTCPay API Key

1. Go to: https://pay.afribit.africa
2. Login to your account
3. Click profile icon (top right) → **Manage Account**
4. Left menu → **API Keys**
5. Click **Generate Key**
6. Set permissions:
   - ✅ View stores
   - ✅ Create stores
   - ✅ Modify stores
   - ✅ View Lightning
   - ✅ Create Lightning invoices
   - ✅ Modify Lightning settings
7. Label: `Afribit NFC Backend`
8. Click **Generate**
9. **COPY THE KEY** (you'll only see it once!)

**Test it:**
```powershell
cd d:\Desktop\nfc\backend
node test-btcpay.js YOUR_API_KEY_HERE
```

---

## 🗄️ How to Setup Database on Render.com

### Method 1: You Do It (5 minutes)

1. Go to: https://render.com
2. Login to your account
3. Click **New +** → **PostgreSQL**
4. Fill in:
   - **Name:** `afribit-nfc-db`
   - **Database:** `afribit_nfc`
   - **User:** `afribit_nfc_user`
   - **Region:** Pick closest to you
   - **Plan:** **Free**
5. Click **Create Database**
6. Wait ~2 minutes
7. Copy **External Database URL**
8. Send me the URL

**It will look like:**
```
postgresql://afribit_nfc_user:long_password_here@dpg-xyz123.oregon-postgres.render.com/afribit_nfc
```

### Method 2: I Do It (if you give me access)

1. Go to Render.com → Settings → Team
2. Click **Invite Member**
3. Enter my email
4. Role: **Developer**
5. I'll create the database for you

---

## 🎯 Next Steps Checklist

- [ ] **Get BTCPay API key** (5 minutes)
  - Test with: `node test-btcpay.js YOUR_KEY`

- [ ] **Setup Render.com database** (5 minutes)
  - Free tier is fine for now

- [ ] **Send me both** (1 minute)
  - Database URL
  - BTCPay API key

- [ ] **I'll configure everything** (15 minutes)
  - Update .env file
  - Generate secure secrets
  - Run migrations
  - Test all endpoints

- [ ] **Start building mobile app!** (Week 3-4)
  - React Native setup
  - NFC integration
  - Card programming

---

## 📁 Important Files

| File | Purpose | Status |
|------|---------|--------|
| `backend/.env` | Environment config | ⚠️ Needs database URL + BTCPay key |
| `backend/src/server.ts` | Main server | ✅ Ready |
| `backend/package.json` | Dependencies | ✅ Installed |
| `backend/test-blink.js` | Test Blink API | ✅ Working |
| `backend/test-btcpay.js` | Test BTCPay API | ⏳ Needs your key |
| `SETUP_INSTRUCTIONS.md` | Detailed guide | ✅ Read this |
| `PROGRESS_REPORT.md` | Current status | ✅ Check progress |

---

## 🔧 Troubleshooting

### "Cannot find module 'sequelize'"
Already installed! Just run `npm install` again if needed.

### "DATABASE_URL not defined"
Need to setup Render.com PostgreSQL first.

### "BTCPay API 401 Unauthorized"
API key is missing or invalid. Generate new one.

### "Blink API error"
Already working! Your API key is valid.

---

## 💻 System Requirements

✅ **Your Setup:**
- Windows with PowerShell ✅
- Node.js (installed via npm commands) ✅
- BTCPay Server at pay.afribit.africa ✅
- Blink account with API key ✅
- Blank NTAG424 DNA cards ✅

⏳ **Still Need:**
- PostgreSQL database (Render.com)
- BTCPay API key

---

## 🎬 Ready to Continue?

**Reply with ONE of these:**

### Option A: "I have both!"
```
Database URL: postgresql://...
BTCPay Key: YOUR_KEY_HERE
```

### Option B: "Help me get database"
I'll guide you through Render.com setup step by step.

### Option C: "You set it up"
Give me access to Render.com, send BTCPay key, I'll do everything.

---

## 📞 Questions?

**Common Questions:**

**Q: How much does Render.com cost?**
A: Free for 90 days, then $7/month for PostgreSQL.

**Q: Can I use local database for testing?**
A: Yes! Install PostgreSQL locally, use `postgresql://localhost:5432/afribit_nfc`

**Q: Is my data secure?**
A: Yes! All sensitive keys encrypted with AES-256 before storage.

**Q: When can I test with real NFC cards?**
A: After we finish backend setup (30 min), then build mobile app (1-2 weeks).

**Q: Do you need access to my servers?**
A: No! Just send me the database URL and BTCPay API key. Or use GitHub collaboration.

---

**Let me know what you need! 🚀**
