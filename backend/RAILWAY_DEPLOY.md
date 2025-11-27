# Railway Deployment Guide

## 🚀 Deploy Afribit NFC Backend to Railway

### Prerequisites
✅ Railway account created
✅ Backend files ready
✅ PostgreSQL database available

### Step-by-Step Deployment

#### 1. **Login to Railway Dashboard**
   - Go to: https://railway.app/dashboard
   - Use your credentials

#### 2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo" OR "Empty Project"

#### 3. **Option A: Deploy from GitHub (Recommended)**
   
   **If you have GitHub:**
   ```bash
   # Initialize git (if not already done)
   cd d:\Desktop\nfc\backend
   git init
   git add .
   git commit -m "Initial backend commit"
   
   # Create GitHub repo and push
   # Then connect it to Railway
   ```
   
   **On Railway:**
   - Connect GitHub account
   - Select `afribit-nfc-backend` repository
   - Railway will auto-detect Node.js project

#### 4. **Option B: Deploy via Railway CLI (Manual)**
   
   ```powershell
   # From backend directory
   cd d:\Desktop\nfc\backend
   
   # Login to Railway (opens browser)
   railway login
   
   # Create new project
   railway init
   
   # Link to project
   railway link
   
   # Deploy
   railway up
   ```

#### 5. **Add PostgreSQL Database**
   
   **Option 1: Use Existing Render Database**
   - Click "Variables" in Railway dashboard
   - Add `DATABASE_URL` manually with your Render connection string:
     ```
     postgresql://afribit_nfc_user:6czqtqgfHjvmvuT00XTGpCmFLZOKExcJ@dpg-d4j1hdchg0os73em3tmg-a.oregon-postgres.render.com/afribit_nfc?sslmode=require
     ```
   
   **Option 2: Create New Railway PostgreSQL**
   - Click "New" → "Database" → "Add PostgreSQL"
   - Railway auto-creates `DATABASE_URL` variable

#### 6. **Set Environment Variables**
   
   In Railway Dashboard → Your Service → Variables tab:
   
   ```env
   NODE_ENV=production
   PORT=${{PORT}}  # Auto-assigned by Railway
   
   DATABASE_URL=${{DATABASE_URL}}  # Auto-assigned if using Railway DB
   
   JWT_SECRET=5K9mJ3nP8qR2tV7wX0yZ4bN6cM1dF8gH5jL2kP9rT3vW6xY0zA4bC7eD1fG4hJ8m
   
   ENCRYPTION_KEY=7N2pQ5sT8vY1zA4cF6hK9mN0rU3wX6yB9eG2jL5oP8qS1tV4xZ7aC0dF3gH6kM9n
   
   BTCPAY_URL=https://pay.afribit.africa
   
   BLINK_API_URL=https://api.blink.sv/graphql
   
   RATE_LIMIT_WINDOW_MS=3600000
   RATE_LIMIT_MAX_REQUESTS=100
   
   ALLOWED_ORIGINS=https://your-frontend-domain.com,https://app.afribit.africa
   ```
   
   **⚠️ DO NOT ADD** (if using Railway PostgreSQL):
   - `BTCPAY_API_KEY` (stored encrypted in DB per merchant)
   - `BLINK_API_KEY` (stored encrypted in DB per merchant)
   - `BLINK_WALLET_ID_*` (fetched per merchant)

#### 7. **Generate Domain**
   - Railway Settings → Networking → Generate Domain
   - You'll get: `https://your-app.up.railway.app`

#### 8. **Update Mobile App**
   
   Edit: `mobile/src/config/constants.ts`
   ```typescript
   export const API_BASE_URL = __DEV__
     ? 'http://192.168.100.29:3001/api'  // Local testing
     : 'https://your-app.up.railway.app/api';  // Production
   ```

#### 9. **Deploy & Monitor**
   - Railway auto-deploys on push (if GitHub connected)
   - Check logs in Railway dashboard
   - Test endpoint: `https://your-app.up.railway.app/health`

---

### 🔧 Troubleshooting

**Build fails:**
- Check Node.js version in `package.json` engines
- Verify `npm run build` works locally

**Database connection fails:**
- Verify `DATABASE_URL` is set correctly
- Check SSL mode in connection string
- Ensure Railway can connect to external DB (Render)

**502 Bad Gateway:**
- Check if `PORT` env variable is used: `process.env.PORT`
- Verify `npm start` runs successfully

---

### 💰 Pricing

**With Existing Render DB:**
- Railway backend: ~$5/month
- Render PostgreSQL: Already paying
- **Total NEW cost: $5/month**

**With Railway PostgreSQL:**
- Railway backend + PostgreSQL: ~$5-7/month
- Can remove Render DB
- **Total cost: $5-7/month**

---

### 🎯 Quick Commands

```powershell
# Login
railway login

# Create project
railway init

# Add PostgreSQL
railway add

# Set environment variable
railway variables set KEY=value

# Deploy
railway up

# View logs
railway logs

# Open dashboard
railway open
```

---

### ✅ Verification Checklist

- [ ] Railway project created
- [ ] PostgreSQL connected
- [ ] Environment variables set
- [ ] Domain generated
- [ ] Deployment successful
- [ ] Health endpoint works
- [ ] Mobile app updated with production URL
- [ ] NFC card registration tested

---

### 🔗 Useful Links

- Railway Dashboard: https://railway.app/dashboard
- Railway Docs: https://docs.railway.app
- Status: https://status.railway.app
