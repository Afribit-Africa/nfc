# 🔑 BTCPay API Key - Permission Issue

## Problem

Your current API key is missing the `btcpay.user.canviewprofile` permission.

**Current key:** `fff7090d548416648f82defc735fa098ceeb6b77`

---

## ✅ Solution: Create New API Key with Correct Permissions

### Step-by-Step Instructions:

1. **Go to BTCPay Server**
   - URL: https://pay.afribit.africa
   - Login with your account

2. **Navigate to API Keys**
   - Click your profile icon (top right)
   - Click **"Manage Account"**
   - Left sidebar → **"API Keys"**

3. **Create New API Key**
   - Click **"Generate Key"** button
   - Label: `Afribit NFC Backend - Full Access`

4. **Enable These Permissions** (IMPORTANT!)

   **User Permissions:**
   - ✅ `View your user profile`
   - ✅ `Create, modify and delete stores you own`
   - ✅ `Manage your user email addresses`

   **Store Permissions:**
   - ✅ `View your stores`
   - ✅ `Create stores`
   - ✅ `Modify stores settings`
   - ✅ `Delete stores`

   **Lightning Permissions:**
   - ✅ `View Lightning` information for all of your stores
   - ✅ `Create invoices` with Lightning
   - ✅ `Modify Lightning` settings for all of your stores

   **Plugin Permissions (if available):**
   - ✅ `Manage plugins`
   - ✅ `Bolt Card Factory` (if shown)

5. **Generate & Copy**
   - Click **"Generate"**
   - **COPY THE KEY IMMEDIATELY** (you'll only see it once!)
   - It will look like: `abc123def456...` (longer than before)

6. **Send Me the New Key**
   - I'll update the `.env` file
   - We'll test the connection
   - Everything should work!

---

## 🧪 Test the New Key

Once you have it, I'll test with:

```powershell
cd d:\Desktop\nfc\backend
node test-btcpay.js YOUR_NEW_KEY_HERE
```

Expected output:
```
✅ User: your@email.com
✅ Found X store(s)
✅ Bolt Card Factory plugin is installed!
✅ BTCPay Server connection successful!
```

---

## ❓ What If "Bolt Card Factory" Isn't Listed?

That's okay! The backend will create factories dynamically when merchants configure their accounts.

Just make sure you have:
- ✅ Store permissions
- ✅ Lightning permissions

The plugin should already be installed on your server (you mentioned it is).

---

## 🚀 After We Get the New Key

I'll:
1. Update `.env` with new key
2. Test BTCPay connection
3. Start the backend server
4. Walk you through creating your first merchant account
5. Configure Blink + BTCPay integration
6. Test card registration flow

**We're almost there!** Just need that API key with proper permissions. 🎉
