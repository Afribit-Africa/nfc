# 🚀 SETUP GUIDE - Let's Get Your Backend Running!

## Current Status

✅ BTCPay Server: `https://pay.afribit.africa`
✅ Blink API Key: Configured
✅ Blink BTC Wallet: `8b118d4f-3adb-439d-a71d-a86e832474b6`
✅ Blink USD Wallet: `95db9b00-c6d6-4aee-bd76-44aeb23349ec`
⚠️ Database: **NEEDS SETUP** (see below)
⚠️ BTCPay API Key: **NEEDED**

---

## 🎯 What We Need From You

### 1. **Database Options** (Pick ONE)

Your Bluehost cPanel MySQL **won't work** - we need PostgreSQL. Here are your options:

#### ✅ Option A: Render.com PostgreSQL (RECOMMENDED - FREE!)

**I can guide you through this:**

1. Go to https://render.com and login with your account
2. Click **"New +"** → **"PostgreSQL"**
3. Fill in:
   - Name: `afribit-nfc-db`
   - Database: `afribit_nfc`
   - User: `afribit_nfc_user`
   - Region: Choose closest to you
   - Plan: **Free** (starts with free tier)
4. Click **"Create Database"**
5. Wait ~2 minutes for it to provision
6. Copy the **"External Database URL"** (looks like `postgresql://...`)
7. Send me that URL (it's safe to share with me for setup)

**👉 Can you do this now? Let me know when you have the DATABASE_URL.**

#### Option B: Local PostgreSQL (for testing only)

```powershell
# Install PostgreSQL on Windows
choco install postgresql

# Create database
psql -U postgres -c "CREATE DATABASE afribit_nfc;"
```

Then use: `DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/afribit_nfc`

#### ❌ Option C: Bluehost MySQL - **NOT COMPATIBLE**

Sorry, this project requires PostgreSQL (not MySQL) because:
- Better JSON support needed for card data
- Render.com free tier includes PostgreSQL
- All our code uses PostgreSQL-specific features

---

### 2. **BTCPay API Key** (NEEDED)

You mentioned you have BTCPay Server running. Now we need an API key:

#### Steps to Get API Key:

1. Go to https://pay.afribit.africa
2. Login to your BTCPay Server account
3. Click your **profile icon** (top right) → **"Manage Account"**
4. Click **"API Keys"** in the left menu
5. Click **"Generate Key"**
6. Set permissions:
   - ✅ View stores
   - ✅ Create stores
   - ✅ Modify stores
   - ✅ View Lightning
   - ✅ Create Lightning invoices
   - ✅ Modify Lightning settings
7. Label: `Afribit NFC Backend`
8. Click **"Generate"**
9. **COPY THE KEY** (you'll only see it once!)
10. Send it to me

**👉 Can you create this API key now?**

---

## 📝 Once You Have Both Items

Send me:
1. ✅ Render.com PostgreSQL URL (or confirm you want local setup)
2. ✅ BTCPay API key

I'll then:
1. Update your `.env` file
2. Generate secure JWT/encryption keys
3. Run the database migrations
4. Test the API endpoints
5. Make sure everything works!

---

## 🔧 Alternative: Direct Access Options

If you want me to set things up directly, you can:

### Option 1: Share Render.com Access
- Add me as **Developer** role to your Render account
- I can create the database and configure everything
- **How:** Settings → Team → Invite Member

### Option 2: GitHub Collaboration (RECOMMENDED)
- I work through GitHub branches/PRs
- You review and merge changes
- More transparent and secure
- **How:** Add me as collaborator to https://github.com/Afribit-Africa/nfc

### Option 3: Remote Session
- We can do a quick screen share
- I guide you through the setup
- You keep all credentials private

**Which option do you prefer?**

---

## ⚡ Quick Start (After Database Setup)

Once you give me the database URL and BTCPay API key, here's what happens:

```powershell
# 1. I'll update your .env file with real credentials

# 2. Install dependencies
cd backend
npm install

# 3. Generate secure secrets
$JWT_SECRET = node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
$ENCRYPTION_KEY = node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# 4. Run database migrations
npm run migrate

# 5. Start the server
npm run dev
```

Then test it:

```powershell
# Test health endpoint
curl http://localhost:3000/health

# Register first merchant (you!)
curl -X POST http://localhost:3000/api/auth/register `
  -H "Content-Type: application/json" `
  -d '{
    "email": "your@email.com",
    "password": "your_secure_password",
    "businessName": "Afribit"
  }'
```

---

## 🤔 Questions?

**Q: Why can't I use Bluehost MySQL?**
A: This project requires PostgreSQL, not MySQL. Render.com offers free PostgreSQL hosting.

**Q: Is Render.com really free?**
A: Yes! Free tier includes:
- 90 days free PostgreSQL
- 256MB RAM
- 1GB storage
- Perfect for testing

After 90 days: $7/month (still very affordable)

**Q: Can I access the backend remotely?**
A: Yes! Once deployed to Render:
- They give you a URL: `https://afribit-nfc-backend.onrender.com`
- I can access logs via Render dashboard (if you share access)
- Or we use GitHub for all changes

**Q: When can we start testing with real NFC cards?**
A: As soon as:
1. Backend is running ✅
2. You give me the database URL ⏳
3. You give me BTCPay API key ⏳
4. We test the API endpoints ⏳

Then I'll build the mobile app and you can start programming cards!

---

## 📞 Next Steps

**Please reply with:**

1. ✅ "I created the Render.com database, here's the URL: postgresql://..."
2. ✅ "Here's my BTCPay API key: ..."

OR

1. ❓ "I need help creating the Render database, can you guide me?"
2. ❓ "I want you to set it up directly, here's access..."

**I'm ready to help! Just let me know what you need.** 🚀
