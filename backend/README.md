# Afribit NFC Backend

Backend API for the Afribit NFC Setup App.

## Prerequisites

- Node.js 18+
- PostgreSQL 15+
- BTCPay Server with Bolt Card Factory plugin
- Blink API credentials

## Quick Start

### 1. Install Dependencies

```powershell
cd backend
npm install
```

### 2. Configure Environment

Create `.env` file (copy from `.env.example`):

```powershell
cp .env.example .env
```

Edit `.env` with your configuration:

```env
NODE_ENV=development
PORT=3000

# Your PostgreSQL connection string (from Render.com or local)
DATABASE_URL=postgresql://username:password@hostname:5432/database_name

# Generate secrets with: openssl rand -base64 32
JWT_SECRET=your_jwt_secret_here
ENCRYPTION_KEY=your_encryption_key_here

# BTCPay Configuration
BTCPAY_URL=https://pay.afribit.africa
BTCPAY_API_KEY=your_btcpay_api_key

# Blink Configuration
BLINK_API_URL=https://api.blink.sv/graphql
BLINK_API_KEY=blink_jjUCcEhalJGoCiewaDBSjDQOyZb7sxNA4mRiH4WH5mwuM3nyzXodW0hZwojrceYT

# Optional
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8081
```

### 3. Run Database Migrations

```powershell
npm run migrate
```

### 4. Start Development Server

```powershell
npm run dev
```

The server will start on `http://localhost:3000`

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new merchant
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout

### Merchant Management

- `GET /api/merchant/profile` - Get profile
- `PUT /api/merchant/profile` - Update profile
- `POST /api/merchant/configure-blink` - Setup Blink integration
- `POST /api/merchant/configure-btcpay` - Setup BTCPay + Bolt Card Factory

### Card Management

- `POST /api/cards/register` - Register new card
- `GET /api/cards` - List all cards
- `GET /api/cards/:cardId` - Get card details
- `GET /api/cards/:cardId/balance` - Get card balance
- `POST /api/cards/:cardId/disable` - Disable card

## Testing API

### Register Merchant

```powershell
curl -X POST http://localhost:3000/api/auth/register `
  -H "Content-Type: application/json" `
  -d '{"email":"merchant@example.com","password":"password123","businessName":"My Business"}'
```

### Login

```powershell
curl -X POST http://localhost:3000/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{"email":"merchant@example.com","password":"password123"}'
```

### Configure Blink (use token from login)

```powershell
curl -X POST http://localhost:3000/api/merchant/configure-blink `
  -H "Content-Type: application/json" `
  -H "Authorization: Bearer YOUR_TOKEN_HERE" `
  -d '{
    "blinkApiKey":"blink_jjUCcEhalJGoCiewaDBSjDQOyZb7sxNA4mRiH4WH5mwuM3nyzXodW0hZwojrceYT",
    "walletIdBTC":"8b118d4f-3adb-439d-a71d-a86e832474b6",
    "walletIdUSD":"95db9b00-c6d6-4aee-bd76-44aeb23349ec"
  }'
```

### Configure BTCPay

```powershell
curl -X POST http://localhost:3000/api/merchant/configure-btcpay `
  -H "Content-Type: application/json" `
  -H "Authorization: Bearer YOUR_TOKEN_HERE" `
  -d '{
    "btcpayApiKey":"YOUR_BTCPAY_API_KEY",
    "storeName":"Afribit Store",
    "factoryName":"Afribit Factory"
  }'
```

## Production Build

```powershell
npm run build
npm start
```

## Database Schema

### merchants
- id (UUID, PK)
- email (unique)
- passwordHash
- businessName
- blinkApiKey (encrypted)
- blinkWalletIdBTC
- blinkWalletIdUSD
- btcpayStoreId
- btcpayFactoryId
- btcpayApiKey (encrypted)
- isActive
- createdAt, updatedAt

### cards
- id (UUID, PK)
- merchantId (FK → merchants)
- cardUid (unique, 7-byte hex)
- lnurlw (LNURL-withdraw link)
- k0Encrypted...k4Encrypted (card keys)
- status (pending/active/disabled/failed)
- lastUsedAt
- createdAt, updatedAt

### sessions
- id (UUID, PK)
- merchantId (FK → merchants)
- token (JWT)
- expiresAt
- createdAt

## Security Features

✅ JWT authentication with 30-day expiration
✅ AES-256 encryption for sensitive keys
✅ Password hashing with PBKDF2
✅ Rate limiting (100 req/hour per IP)
✅ Helmet.js security headers
✅ CORS configuration
✅ Input validation
✅ SQL injection protection (Sequelize ORM)

## Troubleshooting

### Database Connection Error

Ensure your `DATABASE_URL` includes `?sslmode=require` for production:

```
postgresql://user:pass@host:5432/db?sslmode=require
```

### BTCPay API Errors

Verify:
1. BTCPay URL is correct: `https://pay.afribit.africa`
2. API key has proper permissions (store management, Lightning)
3. Bolt Card Factory plugin is installed

### Blink API Errors

Verify:
1. API key is valid
2. Wallet IDs are correct
3. API endpoint is accessible: `https://api.blink.sv/graphql`

## Next Steps

1. Deploy to Render.com (see `RENDER_DEPLOYMENT_GUIDE.md`)
2. Configure production environment variables
3. Setup database backups
4. Configure CI/CD pipeline
5. Setup monitoring (Sentry, LogRocket)

## License

MIT
