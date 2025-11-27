# Render.com Backend Deployment Guide

## Overview

This guide shows how to deploy the Afribit NFC backend on Render.com and grant remote access for development/maintenance.

---

## Prerequisites

- Render.com account (free tier available)
- GitHub account
- Backend repository: https://github.com/Afribit-Africa/nfc

---

## Step 1: Repository Setup

### 1.1 Create Backend Directory Structure

```bash
git clone https://github.com/Afribit-Africa/nfc.git
cd nfc

# Create backend folder
mkdir -p backend
cd backend

# Initialize Node.js project
npm init -y

# Install dependencies
npm install express cors helmet dotenv pg pg-hstore sequelize
npm install jsonwebtoken bcryptjs axios
npm install --save-dev nodemon typescript @types/node @types/express
```

### 1.2 Create Basic Files

**package.json** (add scripts):
```json
{
  "name": "afribit-nfc-backend",
  "version": "1.0.0",
  "scripts": {
    "start": "node dist/server.js",
    "dev": "nodemon src/server.ts",
    "build": "tsc",
    "migrate": "node dist/migrations/run.js"
  },
  "engines": {
    "node": "18.x"
  }
}
```

**tsconfig.json**:
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules"]
}
```

**.env.example**:
```env
# Server
PORT=3000
NODE_ENV=production

# Database
DATABASE_URL=postgresql://user:password@host:5432/dbname

# JWT
JWT_SECRET=your-secret-key-change-this
JWT_EXPIRES_IN=1h

# BTCPay Server
BTCPAY_URL=https://your-btcpay-instance.com
BTCPAY_API_KEY=your-api-key

# Blink API
BLINK_API_URL=https://api.blink.sv/graphql

# Security
ENCRYPTION_KEY=32-byte-hex-key-for-card-keys
```

### 1.3 Basic Server Structure

**src/server.ts**:
```typescript
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { sequelize } from './database';
import routes from './routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000']
}));
app.use(express.json());

// Routes
app.use('/api', routes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
async function start() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected');

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('❌ Server start failed:', error);
    process.exit(1);
  }
}

start();
```

### 1.4 Commit and Push

```bash
git add .
git commit -m "Initial backend setup"
git push origin main
```

---

## Step 2: Render.com Setup

### 2.1 Create Web Service

1. **Login to Render:** https://dashboard.render.com/
2. **New → Web Service**
3. **Connect GitHub repository:** `Afribit-Africa/nfc`
4. **Configure Service:**

```yaml
Name: afribit-nfc-backend
Environment: Node
Region: Oregon (US West) or closest to you
Branch: main
Root Directory: backend
Build Command: npm install && npm run build
Start Command: npm start
```

### 2.2 Configure Environment Variables

In Render dashboard, add these environment variables:

```
NODE_ENV=production
PORT=10000
DATABASE_URL=[Auto-filled by Render PostgreSQL]
JWT_SECRET=[Generate with: openssl rand -hex 32]
ENCRYPTION_KEY=[Generate with: openssl rand -hex 32]
BTCPAY_URL=https://your-btcpay-instance.com
BTCPAY_API_KEY=[From BTCPay Server dashboard]
```

### 2.3 Create PostgreSQL Database

1. **New → PostgreSQL**
2. **Configure:**
   - Name: `afribit-nfc-db`
   - Region: Same as web service
   - Plan: Free tier (256MB RAM, 1GB storage)
3. **Copy Internal Database URL**
4. **Add to Web Service environment variables**

---

## Step 3: Database Schema

**src/models/Merchant.ts**:
```typescript
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../database';

export class Merchant extends Model {
  public id!: string;
  public email!: string;
  public blinkApiKeyHash!: string;
  public btcpayStoreId!: string;
  public btcpayFactoryId?: string;
  public readonly createdAt!: Date;
}

Merchant.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  blinkApiKeyHash: {
    type: DataTypes.STRING,
    allowNull: false
  },
  btcpayStoreId: {
    type: DataTypes.STRING,
    allowNull: false
  },
  btcpayFactoryId: {
    type: DataTypes.STRING
  }
}, {
  sequelize,
  tableName: 'merchants'
});
```

**src/models/Card.ts**:
```typescript
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../database';

export class Card extends Model {
  public id!: string;
  public merchantId!: string;
  public cardUid!: string;
  public lnurlw!: string;
  public keysEncrypted!: string;
  public status!: 'active' | 'suspended' | 'reset';
  public readonly createdAt!: Date;
}

Card.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  merchantId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'merchants',
      key: 'id'
    }
  },
  cardUid: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  lnurlw: {
    type: DataTypes.STRING,
    allowNull: false
  },
  keysEncrypted: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('active', 'suspended', 'reset'),
    defaultValue: 'active'
  }
}, {
  sequelize,
  tableName: 'cards'
});
```

**Run migrations:**
```typescript
// src/migrations/run.ts
import { sequelize } from '../database';
import { Merchant } from '../models/Merchant';
import { Card } from '../models/Card';

async function runMigrations() {
  try {
    await sequelize.sync({ alter: true });
    console.log('✅ Database synced');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

runMigrations();
```

---

## Step 4: Grant Remote Access

### Option A: Add Collaborator to Render Project

1. **Render Dashboard → Project Settings**
2. **Members → Invite Member**
3. **Email:** developer@example.com
4. **Role:** Developer (can deploy, view logs)

### Option B: Provide SSH/Shell Access

Render doesn't support direct SSH, but you can:

1. **View Logs:**
   ```bash
   # Install Render CLI
   npm install -g @render-cli/render

   # Login
   render login

   # View logs
   render logs afribit-nfc-backend --tail
   ```

2. **Shell Access (limited):**
   - Render Dashboard → Service → Shell (web-based)

### Option C: GitHub Collaboration (RECOMMENDED)

1. **Add collaborator to GitHub repo:**
   ```bash
   # You (owner) run:
   # GitHub → Settings → Collaborators → Add people
   ```

2. **Developer workflow:**
   ```bash
   git clone https://github.com/Afribit-Africa/nfc.git
   cd nfc/backend

   # Make changes
   git checkout -b feature/new-endpoint
   # ... edit files ...
   git add .
   git commit -m "Add new endpoint"
   git push origin feature/new-endpoint

   # Create PR → Merge → Auto-deploy on Render
   ```

### Option D: Environment Variable Access

**Create a read-only API for env vars:**

```typescript
// src/routes/admin.ts
import { Router } from 'express';
import { authenticateAdmin } from '../middleware/auth';

const router = Router();

router.get('/config', authenticateAdmin, (req, res) => {
  res.json({
    btcpayUrl: process.env.BTCPAY_URL,
    blinkUrl: process.env.BLINK_API_URL,
    nodeEnv: process.env.NODE_ENV,
    // Never expose secrets!
    // btcpayApiKey: 'REDACTED'
  });
});

export default router;
```

---

## Step 5: Deployment Commands

### Manual Deploy from Local

```bash
# Build locally
npm run build

# Deploy via Render CLI
render deploy afribit-nfc-backend
```

### Auto-Deploy (Recommended)

Render auto-deploys on every push to `main`:

```bash
git add .
git commit -m "Update backend"
git push origin main
# Render auto-deploys in ~2 minutes
```

### Rollback if Needed

```bash
# Render Dashboard → Deploys → Select previous version → Redeploy
```

---

## Step 6: Monitoring & Debugging

### View Logs

**Real-time:**
```bash
# Render CLI
render logs afribit-nfc-backend --tail

# Or in Dashboard
# Services → afribit-nfc-backend → Logs
```

**Search logs:**
```bash
render logs afribit-nfc-backend --search "ERROR"
```

### Health Checks

```bash
# Test health endpoint
curl https://afribit-nfc-backend.onrender.com/health

# Response:
# {"status":"ok","timestamp":"2024-11-25T12:34:56.789Z"}
```

### Database Access

**Via Render Dashboard:**
1. PostgreSQL service → Connect → Copy connection string
2. Use with pgAdmin or DBeaver

**Via psql CLI:**
```bash
psql "postgres://user:pass@host:5432/db?sslmode=require"

# List tables
\dt

# Query merchants
SELECT * FROM merchants;
```

---

## Step 7: Security Best Practices

### API Key Rotation

```typescript
// src/services/merchant.ts
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

export async function rotateApiKey(merchantId: string) {
  const newApiKey = crypto.randomBytes(32).toString('hex');
  const hashedKey = await bcrypt.hash(newApiKey, 10);

  await Merchant.update(
    { blinkApiKeyHash: hashedKey },
    { where: { id: merchantId } }
  );

  return newApiKey; // Return once to merchant, then discarded
}
```

### Rate Limiting

```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Max 100 requests per window
  message: 'Too many requests, please try again later'
});

app.use('/api/', limiter);
```

### Encryption for Card Keys

```typescript
import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const KEY = Buffer.from(process.env.ENCRYPTION_KEY!, 'hex');

export function encryptKeys(keys: any): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);

  const encrypted = Buffer.concat([
    cipher.update(JSON.stringify(keys), 'utf8'),
    cipher.final()
  ]);

  const authTag = cipher.getAuthTag();

  return Buffer.concat([iv, authTag, encrypted]).toString('base64');
}

export function decryptKeys(encrypted: string): any {
  const data = Buffer.from(encrypted, 'base64');
  const iv = data.slice(0, 16);
  const authTag = data.slice(16, 32);
  const encryptedData = data.slice(32);

  const decipher = crypto.createDecipheriv(ALGORITHM, KEY, iv);
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([
    decipher.update(encryptedData),
    decipher.final()
  ]);

  return JSON.parse(decrypted.toString('utf8'));
}
```

---

## Step 8: CI/CD with GitHub Actions

**.github/workflows/deploy.yml**:
```yaml
name: Deploy to Render

on:
  push:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install dependencies
        run: |
          cd backend
          npm ci

      - name: Run tests
        run: |
          cd backend
          npm test

      - name: Build
        run: |
          cd backend
          npm run build

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - name: Trigger Render Deploy
        run: |
          curl -X POST \
            -H "Authorization: Bearer ${{ secrets.RENDER_API_KEY }}" \
            https://api.render.com/deploy/srv-YOUR-SERVICE-ID?key=YOUR-DEPLOY-HOOK-KEY
```

---

## Step 9: Custom Domain (Optional)

### Add Custom Domain to Render

1. **Render Dashboard → Service → Settings → Custom Domains**
2. **Add domain:** `api.afribit.com`
3. **Copy CNAME record**
4. **Update DNS:**
   ```
   Type: CNAME
   Name: api
   Value: afribit-nfc-backend.onrender.com
   ```

5. **Wait for SSL certificate** (auto-generated by Render)

---

## Step 10: Backup Strategy

### Automated Database Backups

Render Pro plan includes auto-backups. For free tier:

```typescript
// src/scripts/backup.ts
import { exec } from 'child_process';
import { promisify } from 'util';
import AWS from 'aws-sdk';

const execAsync = promisify(exec);
const s3 = new AWS.S3();

async function backupDatabase() {
  const timestamp = new Date().toISOString();
  const filename = `backup-${timestamp}.sql`;

  // Dump database
  const { stdout } = await execAsync(
    `pg_dump ${process.env.DATABASE_URL} > /tmp/${filename}`
  );

  // Upload to S3 or similar
  await s3.putObject({
    Bucket: 'afribit-backups',
    Key: filename,
    Body: require('fs').readFileSync(`/tmp/${filename}`)
  }).promise();

  console.log(`✅ Backup created: ${filename}`);
}

// Run daily via cron job or Render's cron job feature
backupDatabase();
```

---

## Troubleshooting

### Build Fails

```bash
# Check build logs in Render dashboard
# Common fixes:

# Missing dependencies
npm install --save missing-package

# TypeScript errors
npm run build
# Fix errors shown

# Port issues
# Ensure using process.env.PORT in server.ts
```

### Database Connection Issues

```bash
# Test connection
psql $DATABASE_URL

# Check SSL mode (Render requires SSL)
DATABASE_URL=postgres://...?sslmode=require
```

### Environment Variable Not Loading

```bash
# Verify in Render dashboard
# Re-deploy after adding vars
# Check .env file is NOT committed to git
```

---

## Cost Breakdown (Render.com)

### Free Tier
- Web Service: $0/month (750 hours, then sleeps after 15min inactivity)
- PostgreSQL: $0/month (256MB RAM, 1GB storage, 30 day retention)
- SSL Certificate: Free (auto-renew)

### Paid Tiers (If Needed)
- Starter: $7/month (always-on, 512MB RAM)
- Standard: $25/month (1GB RAM, auto-scaling)
- Pro: $85/month (4GB RAM, teams, advanced features)

**Recommendation:** Start with free tier, upgrade when you hit limits.

---

## Developer Access Summary

### What You Need to Provide

1. **GitHub Collaborator Access:**
   - Repo: `Afribit-Africa/nfc`
   - Permission: Write (can push to branches, create PRs)

2. **Render Access (Optional):**
   - Invite to Render project
   - Role: Developer
   - Can view logs, manually deploy

3. **Environment Variables (Secure Method):**
   - Share via 1Password, BitWarden, or encrypted file
   - Never in email/Slack

4. **BTCPay Server Access (For Testing):**
   - Read-only API key or test account

### What Developer Can Do

✅ View code, make changes, create PRs
✅ View deployment logs on Render
✅ Manually trigger deploys
✅ Access database via connection string
✅ Debug production issues

❌ Cannot delete services (only owner can)
❌ Cannot change billing (only owner can)

---

## Next Steps

1. ✅ Create Render account
2. ✅ Fork/clone GitHub repo
3. ✅ Setup backend structure (use templates above)
4. ✅ Create Render web service
5. ✅ Create PostgreSQL database
6. ✅ Configure environment variables
7. ✅ Deploy backend
8. ✅ Test health endpoint
9. ✅ Add collaborator access
10. ✅ Begin development

---

## Support Resources

- Render Docs: https://render.com/docs
- Render Community: https://community.render.com/
- Node.js Best Practices: https://github.com/goldbergyoni/nodebestpractices
- PostgreSQL Docs: https://www.postgresql.org/docs/

---

## Contact for Issues

If deployment issues arise:

1. **Check Render logs** first
2. **Verify environment variables**
3. **Test database connection**
4. **Review recent commits** for breaking changes
5. **Contact via GitHub Issues** on the repo
