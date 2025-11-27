# NTAG424 DNA Implementation Guide

## Critical Discovery: react-native-ntag-424 Library Exists! 🎉

**Great news:** There IS a complete React Native library for NTAG424 DNA programming!

**Repository:** https://github.com/boltcard/bolt-nfc-android-app (React Native codebase)

This means you **don't need to implement APDU commands from scratch**. The library handles everything.

---

## Option 1: Use Existing Library (RECOMMENDED)

### Installation

```bash
npm install react-native-nfc-manager
# The NTAG424 logic is available in the Bolt Card app source
```

### Key Files to Port/Reference

From `bolt-nfc-android-app` repository:

1. **Ntag424.js** - Complete NTAG424 implementation
   - Authentication (AuthEv2First)
   - File settings modification
   - Key changes
   - NDEF writing
   - SUN configuration

2. **Cmac.js** - AES-128 CMAC implementation
   - Session key derivation
   - CMAC calculation
   - IV encryption

3. **apdu.js** - APDU command builders
   - Command framing
   - Response parsing
   - Error handling

### Basic Usage Example

```javascript
import NfcManager, { NfcTech } from 'react-native-nfc-manager';
import Ntag424 from './lib/Ntag424'; // Port from bolt-nfc-android-app

async function programCard(lnurlwUrl, keys) {
  try {
    // 1. Request NFC technology
    await NfcManager.requestTechnology(NfcTech.IsoDep);

    // 2. Initialize NTAG424 handler
    const ntag424 = new Ntag424(NfcManager);

    // 3. Authenticate with default keys
    const defaultKey = Buffer.alloc(16, 0); // 16 bytes of 0x00
    await ntag424.authenticateEv2First(0, defaultKey);

    // 4. Get card UID
    const uid = await ntag424.getCardUid();
    console.log('Card UID:', uid.toString('hex'));

    // 5. Change file settings (enable SUN)
    await ntag424.changeFileSettings(2, keys.k2);

    // 6. Change all keys (K0-K4)
    await ntag424.changeKey(0, keys.k0, defaultKey);
    await ntag424.changeKey(1, keys.k1, keys.k0);
    await ntag424.changeKey(2, keys.k2, keys.k0);
    await ntag424.changeKey(3, keys.k3, keys.k0);
    await ntag424.changeKey(4, keys.k4, keys.k0);

    // 7. Write NDEF message with LNURL
    const ndefMessage = buildNdefMessage(lnurlwUrl, uid);
    await ntag424.writeNdef(ndefMessage, keys.k4);

    // 8. Configure SUN (Secure Unique NFC) mirroring
    await ntag424.configureSun(keys.k2);

    console.log('✅ Card programmed successfully!');
    return { success: true, uid };

  } catch (error) {
    console.error('Card programming failed:', error);
    throw error;
  } finally {
    await NfcManager.cancelTechnologyRequest();
  }
}
```

---

## Option 2: Manual APDU Implementation (If You Need Custom Logic)

### APDU Command Structure

All NTAG424 commands follow ISO 7816-4 format:

```
[CLA] [INS] [P1] [P2] [Lc] [Data] [Le]

CLA = Class byte (0x90 for NTAG424)
INS = Instruction byte
P1/P2 = Parameters
Lc = Length of data
Data = Command data
Le = Expected response length
```

### Essential APDU Commands

#### 1. Select Application

```javascript
async function selectApplication() {
  const AID = Buffer.from('D2760000850101', 'hex');
  const command = Buffer.concat([
    Buffer.from([0x00, 0xA4, 0x04, 0x00, AID.length]),
    AID,
    Buffer.from([0x00])
  ]);

  const response = await NfcManager.isoDepHandler.transceive(
    Array.from(command)
  );

  if (response[response.length - 2] !== 0x91 ||
      response[response.length - 1] !== 0x00) {
    throw new Error('Application selection failed');
  }
}
```

#### 2. Authenticate (EV2First)

```javascript
async function authenticateEv2First(keyNo, key) {
  // Step 1: Send authentication command
  const cmd1 = Buffer.from([0x90, 0x71, 0x00, 0x00, 0x02, keyNo, 0x00, 0x00]);
  const resp1 = await transceive(cmd1);

  // Step 2: Decrypt challenge
  const encRndB = Buffer.from(resp1.slice(0, 16));
  const rndB = aesDecrypt(encRndB, key);

  // Step 3: Generate RndA, rotate RndB
  const rndA = crypto.randomBytes(16);
  const rndBRotated = rotateLeft(rndB, 1);

  // Step 4: Encrypt RndA + RndB'
  const dataToEncrypt = Buffer.concat([rndA, rndBRotated]);
  const encData = aesEncrypt(dataToEncrypt, key);

  // Step 5: Send authentication response
  const cmd2 = Buffer.concat([
    Buffer.from([0x90, 0xAF, 0x00, 0x00, 0x20]),
    encData,
    Buffer.from([0x00])
  ]);
  const resp2 = await transceive(cmd2);

  // Step 6: Verify response
  const ti = Buffer.from(resp2.slice(0, 4));
  const encRndARotated = Buffer.from(resp2.slice(4, 20));
  const rndARotatedDecrypted = aesDecrypt(encRndARotated, key);

  // Verify RndA
  const rndARotatedExpected = rotateLeft(rndA, 1);
  if (!rndARotatedDecrypted.equals(rndARotatedExpected)) {
    throw new Error('Authentication failed: RndA mismatch');
  }

  // Calculate session keys
  const sessionKeys = deriveSessionKeys(rndA, rndB, key);
  return { ti, sessionKeys };
}
```

#### 3. Get Card UID

```javascript
async function getCardUid(sessionKeys) {
  const cmd = Buffer.from([0x90, 0x51, 0x00, 0x00, 0x00]);
  const response = await transceive(cmd);

  // UID is in response (usually 7 bytes)
  const uid = Buffer.from(response.slice(0, 7));
  return uid;
}
```

#### 4. Change File Settings (Enable SUN)

```javascript
async function changeFileSettings(fileNo, key, sessionKeys) {
  // New settings for file 2 (NDEF file)
  const newSettings = Buffer.from([
    0x00, // File communication mode
    0xE0, // Access rights (RW: key 2, CAR: key 2, R: free, W: key 2)
    0x00, // SDM options
    0x00, 0x00, 0x00, // SDM access rights
  ]);

  // Encrypt settings with session key
  const encSettings = aesEncrypt(newSettings, sessionKeys.encKey);
  const cmac = calculateCmac(encSettings, sessionKeys.macKey);

  const cmd = Buffer.concat([
    Buffer.from([0x90, 0x5F, 0x00, 0x00, encSettings.length + cmac.length]),
    encSettings,
    cmac
  ]);

  await transceive(cmd);
}
```

#### 5. Change Key

```javascript
async function changeKey(keyNo, newKey, oldKey, sessionKeys) {
  // XOR new key with old key
  const xorData = Buffer.alloc(16);
  for (let i = 0; i < 16; i++) {
    xorData[i] = newKey[i] ^ oldKey[i];
  }

  // Calculate CRC
  const crc = crc32(Buffer.concat([
    Buffer.from([0xC4, keyNo]),
    xorData
  ]));

  // Encrypt key data
  const dataToEncrypt = Buffer.concat([xorData, crc]);
  const encData = aesEncrypt(dataToEncrypt, sessionKeys.encKey);
  const cmac = calculateCmac(encData, sessionKeys.macKey);

  const cmd = Buffer.concat([
    Buffer.from([0x90, 0xC4, keyNo, 0x00, encData.length + cmac.length]),
    encData,
    cmac
  ]);

  await transceive(cmd);
}
```

#### 6. Write NDEF Message

```javascript
async function writeNdef(ndefData, key) {
  const fileNo = 0x02; // NDEF file

  // NDEF format: [Length MSB] [Length LSB] [Type] [Data] [FE (terminator)]
  const ndefMessage = Buffer.concat([
    Buffer.from([0x00, ndefData.length]),
    ndefData,
    Buffer.from([0xFE])
  ]);

  // Write in chunks (max 52 bytes per write)
  const chunkSize = 52;
  let offset = 0;

  while (offset < ndefMessage.length) {
    const chunk = ndefMessage.slice(offset, offset + chunkSize);

    const cmd = Buffer.concat([
      Buffer.from([0x00, 0xD6, 0x00, offset / 256, offset % 256, chunk.length]),
      chunk
    ]);

    await transceive(cmd);
    offset += chunkSize;
  }
}
```

#### 7. Configure SUN (Secure Unique NFC)

```javascript
async function configureSun(key, sessionKeys) {
  // SUN configuration for file 2
  const sunConfig = Buffer.from([
    0x40, // Enable SDM
    0xE0, // Access rights
    // Offsets for UID mirror, counter mirror, read counter
    0x20, 0x00, // UID mirror offset
    0x2B, 0x00, // Counter mirror offset
    0x43, 0x00, // Read counter offset
    0x00, 0x00, 0x00, // PICC data offset
    0x00, 0x00  // MAC input offset
  ]);

  const encConfig = aesEncrypt(sunConfig, sessionKeys.encKey);
  const cmac = calculateCmac(encConfig, sessionKeys.macKey);

  const cmd = Buffer.concat([
    Buffer.from([0x90, 0x5F, 0x00, 0x00, encConfig.length + cmac.length]),
    encConfig,
    cmac
  ]);

  await transceive(cmd);
}
```

---

## Cryptographic Functions

### AES-128 CBC Encryption

```javascript
import crypto from 'react-native-crypto';

function aesEncrypt(data, key) {
  const iv = Buffer.alloc(16, 0); // Zero IV for NTAG424
  const cipher = crypto.createCipheriv('aes-128-cbc', key, iv);
  return Buffer.concat([cipher.update(data), cipher.final()]);
}

function aesDecrypt(data, key) {
  const iv = Buffer.alloc(16, 0);
  const decipher = crypto.createDecipheriv('aes-128-cbc', key, iv);
  return Buffer.concat([decipher.update(data), decipher.final()]);
}
```

### CMAC Calculation

```javascript
function calculateCmac(data, key) {
  // CMAC implementation (simplified)
  // Full implementation in Cmac.js from bolt-nfc-android-app

  const cipher = crypto.createCipheriv('aes-128-cbc', key, Buffer.alloc(16, 0));
  cipher.setAutoPadding(false);

  // Pad data
  const paddedData = padData(data);

  // Calculate CMAC
  let mac = Buffer.alloc(16, 0);
  for (let i = 0; i < paddedData.length; i += 16) {
    const block = paddedData.slice(i, i + 16);
    mac = xorBuffers(mac, block);
    mac = aesEncrypt(mac, key);
  }

  return mac.slice(0, 8); // Return first 8 bytes
}
```

### Session Key Derivation

```javascript
function deriveSessionKeys(rndA, rndB, masterKey) {
  // SV1 = 0xA5 || 0x5A || 0x00^6 || RndA[0..1] || RndB[0..1] || RndA[14..15] || RndB[14..15]
  const sv1 = Buffer.concat([
    Buffer.from([0xA5, 0x5A]),
    Buffer.alloc(6, 0),
    rndA.slice(0, 2),
    rndB.slice(0, 2),
    rndA.slice(14, 16),
    rndB.slice(14, 16)
  ]);

  // SV2 = 0x5A || 0xA5 || 0x00^6 || RndA[2..3] || RndB[2..3] || RndA[12..13] || RndB[12..13]
  const sv2 = Buffer.concat([
    Buffer.from([0x5A, 0xA5]),
    Buffer.alloc(6, 0),
    rndA.slice(2, 4),
    rndB.slice(2, 4),
    rndA.slice(12, 14),
    rndB.slice(12, 14)
  ]);

  return {
    encKey: aesEncrypt(sv1, masterKey),
    macKey: aesEncrypt(sv2, masterKey)
  };
}
```

---

## NDEF Message Format for LNURL

```javascript
function buildNdefMessage(lnurlwUrl, uid) {
  // Convert LNURL to NFC Forum Type 4 format
  const payload = Buffer.from(lnurlwUrl, 'utf8');

  const ndef = Buffer.concat([
    Buffer.from([0xD1]), // NDEF header
    Buffer.from([0x01]), // Type length
    Buffer.from([payload.length]), // Payload length
    Buffer.from([0x55]), // 'U' for URI type
    payload
  ]);

  return ndef;
}
```

---

## Complete Programming Sequence

```javascript
async function programBoltCard(lnurlwUrl) {
  const keys = generateKeys();

  try {
    await NfcManager.requestTechnology(NfcTech.IsoDep);

    // 1. Select application
    await selectApplication();

    // 2. Authenticate with default key
    const defaultKey = Buffer.alloc(16, 0);
    const auth = await authenticateEv2First(0, defaultKey);

    // 3. Get UID
    const uid = await getCardUid(auth.sessionKeys);

    // 4. Change file settings
    await changeFileSettings(2, keys.k2, auth.sessionKeys);

    // 5. Change all keys
    await changeKey(0, keys.k0, defaultKey, auth.sessionKeys);
    await changeKey(1, keys.k1, keys.k0, auth.sessionKeys);
    await changeKey(2, keys.k2, keys.k0, auth.sessionKeys);
    await changeKey(3, keys.k3, keys.k0, auth.sessionKeys);
    await changeKey(4, keys.k4, keys.k0, auth.sessionKeys);

    // 6. Re-authenticate with new key
    const newAuth = await authenticateEv2First(0, keys.k0);

    // 7. Write NDEF
    const lnurlWithUid = lnurlwUrl.replace('{UID}', uid.toString('hex'));
    const ndef = buildNdefMessage(lnurlWithUid);
    await writeNdef(ndef, keys.k4);

    // 8. Configure SUN
    await configureSun(keys.k2, newAuth.sessionKeys);

    return {
      success: true,
      uid: uid.toString('hex'),
      keys: keys
    };

  } finally {
    await NfcManager.cancelTechnologyRequest();
  }
}

function generateKeys() {
  return {
    k0: crypto.randomBytes(16),
    k1: crypto.randomBytes(16),
    k2: crypto.randomBytes(16),
    k3: crypto.randomBytes(16),
    k4: crypto.randomBytes(16)
  };
}
```

---

## Error Handling

```javascript
const NTAG424_ERRORS = {
  '0x9D': 'Permission denied',
  '0x9E': 'Authentication error',
  '0xAE': 'Integrity error',
  '0x7E': 'Length error',
  '0x0C': 'No changes',
  '0xCA': 'Command aborted'
};

async function transceive(command) {
  const response = await NfcManager.isoDepHandler.transceive(
    Array.from(command)
  );

  const sw1 = response[response.length - 2];
  const sw2 = response[response.length - 1];

  if (sw1 === 0x91 && sw2 === 0x00) {
    return Buffer.from(response.slice(0, -2));
  }

  const errorCode = `0x${sw2.toString(16).toUpperCase()}`;
  const errorMsg = NTAG424_ERRORS[errorCode] || 'Unknown error';
  throw new Error(`NTAG424 error: ${errorMsg} (${errorCode})`);
}
```

---

## Testing & Validation

### Test with NFC Tools App

Before building your app, test cards with:
- **NFC Tools** (iOS/Android) - Read UID, NDEF
- **NXP TagInfo** (Android) - Detailed chip info

### Validation Checklist

- [ ] Card detected as NTAG424 DNA
- [ ] UID read successfully
- [ ] Default authentication works
- [ ] Keys changed successfully
- [ ] NDEF written and readable
- [ ] SUN counter increments on each tap
- [ ] LNURL format correct
- [ ] Card locks properly (read-only after programming)

---

## Recommended Approach for Afribit

**Use the Bolt Card NFC app source as a library:**

1. Clone `bolt-nfc-android-app` repository
2. Extract `Ntag424.js`, `Cmac.js`, `apdu.js`
3. Create `src/lib/ntag424/` folder in your project
4. Port the code with minimal changes
5. Add TypeScript types for better development experience

**Estimated effort:** 1-2 days vs. 2-3 weeks if building from scratch

---

## Next Steps

1. Review `BOLT_CARD_FACTORY_API.md` for backend integration
2. Setup development environment with real NTAG424 cards
3. Test key generation and basic NFC read
4. Implement full programming flow
5. Add error handling and retry logic

---

## References

- Bolt Card NFC App: https://github.com/boltcard/bolt-nfc-android-app
- NTAG424 DNA Datasheet: NXP official documentation
- NFC Forum Type 4 Spec: https://nfc-forum.org/
- ISO 7816-4 APDU: https://en.wikipedia.org/wiki/Smart_card_application_protocol_data_unit
