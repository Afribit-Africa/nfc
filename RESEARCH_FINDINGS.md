# NTAG424 DNA NFC Programming Research Findings

## 1. Official Bolt Card NFC Programmer App (React Native)

### Source Code Repository
**Repository:** https://github.com/boltcard/bolt-nfc-android-app
- **Language:** React Native (JavaScript/TypeScript)
- **Stars:** 41 stars, 16 forks
- **Last Updated:** September 2024
- **Platform Support:** Android (with iOS support added in v0.2.0+)
- **Key Files Found:**
  - `src/class/Ntag424.js` - Core NTAG424 implementation with APDU commands
  - `src/utils/Cmac.js` - AES-128 CMAC implementation

### Key Technologies Used
1. **react-native-nfc-manager** - Cross-platform NFC library
2. **NXP TapLinx SDK** - For advanced NTAG424 DNA features (Android)
3. **crypto-js** - For AES encryption operations
4. **Custom CMAC implementation** - Based on cryptojs-extension

### APDU Commands Implementation (From Ntag424.js)

#### Basic File Selection
```javascript
// ISO Select Application
const isoSelectFileBytes = hexToBytes('00A4040007D276000085010100');
```

#### Authentication (AuthEv2First)
```javascript
// Step 1: Start authentication
const bytes = hexToBytes('9071000005' + keyNo + '0300000000');

// Step 2: Continue with RndA/RndB exchange
const secondAuthBytes = hexToBytes('90AF000020' + RndARndBEnc + '00');
```

#### Change File Settings (for SUN/SDM configuration)
```javascript
const cmdHeader = '905F0000';
const fileNo = '02'; // NDEF file

// File settings structure:
// - File Option (SDM/mirroring): 0x40
// - Access Rights: 0x00E0
// - UID mirror + SDM flags: 0xC1
// - SDM access rights: 0xFF12
// - PICC data offset (3 bytes)
// - MAC offset (3 bytes)
// - MAC input offset (3 bytes)
```

#### Change Key
```javascript
const changeKeyHex = '90C40000' + lc + keyNo + encKeyData + truncatedMac + '00';
```

#### Get Card UID
```javascript
const getCardUidBytes = hexToBytes('9051000008' + truncatedMac + '00');
```

#### Write NDEF Message
```javascript
// Step 1: Select NDEF file
await sendAPDUCommand(hexToBytes('00A4000002E10300'));
await sendAPDUCommand(hexToBytes('00A4000002E10400'));

// Step 2: Write NDEF data
const isoUpdateBinary = '00D60000' + lcHex + ndefLength + ndefMessage;
```

### Encryption/Security Implementation

#### Session Key Generation
```javascript
// SV1 (Encryption key)
let sv1 = 'A55A00010080' + svPost;
const sesAuthEnc = CryptoJS.CMAC(key, CryptoJS.enc.Hex.parse(sv1));

// SV2 (MAC key)
let sv2 = '5AA500010080' + svPost;
const sesAuthMac = CryptoJS.CMAC(key, CryptoJS.enc.Hex.parse(sv2));
```

#### IV Generation for Encryption
```javascript
function ivEncryption(ti, cmdCtr, sesAuthEncKey) {
  const ivData = AES.encrypt(
    CryptoJS.enc.Hex.parse('A55A' + ti + cmdCtr + '0000000000000000'),
    CryptoJS.enc.Hex.parse(sesAuthEncKey),
    { mode: CryptoJS.mode.ECB, keySize: 128 / 8, padding: CryptoJS.pad.NoPadding }
  );
  return ivData.ciphertext.toString(CryptoJS.enc.Hex);
}
```

#### CMAC Calculation
```javascript
Ntag424.calcMac = function(commandData) {
  const commandMac = CryptoJS.CMAC(
    CryptoJS.enc.Hex.parse(Ntag424.sesAuthMacKey),
    CryptoJS.enc.Hex.parse(commandData)
  );
  const commandMacHex = commandMac.toString();

  // Truncate to 8 bytes (keep every other byte)
  const truncatedMacBytes = hexToBytes(commandMacHex).filter((element, index) => {
    return (index + 1) % 2 === 0;
  });
  return bytesToHex(truncatedMacBytes);
}
```

---

## 2. Manual Card Creation Documentation

**Document:** https://github.com/boltcard/boltcard/blob/main/docs/CARD_MANUAL.md

### Manual Programming Steps Using NXP TagXplorer

#### Prerequisites
- NXP NTAG424 DNA cards
- NFC reader/writer (e.g., Identiv uTrust 3700 F)
- NXP TagXplorer software
- Java Runtime Environment

#### Step-by-Step Process

1. **Connect to Card**
   - Launch TagXplorer
   - Connect to NFC reader
   - Place card and click "Connect Tag"

2. **Initial NDEF Setup**
   - Select `NDEF Operations` → `Read NDEF`
   - If error, format card with `Format NDEF`
   - Set Protocol to `https://`
   - Set URI Data to: `lnurlw://card.yourdomain.com/ln`

3. **Configure SUN (Secure Unique NFC)**
   - Add PICC DATA placeholder: `?p=00000000000000000000000000000000`
   - Add counter placeholder: `&c=0000000000000000`
   - Note the positions (e.g., p_position=41, c_position=76)
   - Write to tag

4. **Fix URI Prefix**
   - Go to `NTAG Operations` → `NTAG 424 DNA` → `Read/Write data`
   - Select File No: `NDEF File - 02`
   - Read NDEF data
   - Find bytes `5504` (6 bytes from start)
   - Change `04` (https://) to `00` (no prefix)
   - Write back to card

5. **Configure SDM Authentication**
   - Authenticate with default keys (all zeros)
   - Go to `Get/Change File Settings`
   - Set File Options:
     - File No: 02
     - SDM Options: Enable SDM and PICC data
     - SDM Access Rights: Set appropriate values
     - PICC Data Offset: Position noted earlier (e.g., 41)
     - SDM MAC Offset: Counter position (e.g., 76)
     - SDM MAC Input Offset: Same as MAC offset
   - Click `Change File Settings`

6. **Change Application Keys**
   - Authenticate with key 00 (default: all zeros)
   - Use `Change Key` for each key (00-04)
   - Provide old key, new key, and key version
   - **CRITICAL:** Save all keys securely - cannot recover card if keys are lost

7. **Lock the Card**
   - Set Access Rights to lock file settings
   - Typical: ReadWrite=0x0, Change=0x0, Read=0xE, Write=0x0

---

## 3. React Native Libraries Available

### 3.1 react-native-ntag-424 (⭐ RECOMMENDED)
**Repository:** https://github.com/morozj01/react-native-ntag-424
**NPM:** https://www.npmjs.com/package/react-native-ntag-424

**Features:**
- 🔓 Authentication and session management
- 🔑 Setting encryption keys
- 📁 Reading and writing file data
- 📲 Configuring SDM and SUN
- Full TypeScript support
- Uses react-native-nfc-manager for NFC operations
- Uses react-native-quick-crypto for crypto operations

**Example Usage:**
```javascript
import Ntag424 from 'react-native-ntag-424';
import nfcManager from 'react-native-nfc-manager';

const ntag424 = new Ntag424(nfcManager);

async function scan() {
  await ntag424.initiate();
  await ntag424.selectFile('application');
  await ntag424.authenticateEv2First(0, Buffer.alloc(16));
  const uid = await ntag424.getCardUid();
  await ntag424.terminate();
}
```

**Documentation:** https://morozj01.github.io/react-native-ntag-424/classes/default.html

### 3.2 react-native-nfc-manager (Base Library)
**Repository:** https://github.com/revtel/react-native-nfc-manager
**NPM:** react-native-nfc-manager (194k weekly downloads)

**Features:**
- Cross-platform NFC support (Android & iOS)
- IsoDep/NfcA technology support
- `transceive()` method for raw APDU commands
- Tag discovery and connection management

---

## 4. CMAC & Crypto Libraries

### 4.1 AES-CMAC Implementation
**From boltcard app:** `src/utils/Cmac.js`
- Pure JavaScript AES-CMAC implementation
- Based on cryptojs-extension by artjomb
- Implements SP 800-38B CMAC specification
- Supports OneZeroPadding and NoPadding
- Includes utility functions for bit shifting, XOR operations

### 4.2 JavaScript Crypto Libraries

#### ntag424-nodejs
**Repository:** https://github.com/ashurbeyli/ntag424-nodejs
**Features:**
- TypeScript implementation
- SDM authentication verification
- PICC data decryption
- CMAC validation
- Session key generation
- Ready-to-use functions for server-side validation

**Key Functions:**
```javascript
// Decrypt PICC data
decryptPiccData(piccData, sdmKey)

// Generate session key
generateSdmSessionKey(fileReadKey, purpose, uid, readCtr, options)

// Calculate CMAC
calculateCmac(key, data)

// Verify complete SDM authentication
verifySdmAuth(piccDataHex, providedCmacHex, sdmKeyHex)
```

#### ntag424-js
**Repository:** https://github.com/MxAshUp/ntag424-js
**Features:**
- NTAG424 APDU command abstraction
- NDEF message parsing
- PICCData decryption
- CMAC verification
- Comprehensive command implementation

#### react-native-quick-crypto
- High-performance crypto polyfill for React Native
- Native implementation using JSI
- Drop-in replacement for Node's crypto module
- Required dependency for react-native-ntag-424

---

## 5. Python/Node.js Libraries (For Reference/Porting)

### 5.1 nfc-developer/sdm-backend (Python)
**Repository:** https://github.com/nfc-developer/sdm-backend
**Stars:** 104 stars

**Features:**
- Backend server for SDM (Secure Dynamic Messaging)
- Supports PICCData decryption
- SDMENCFileData decryption
- SDMMAC validation
- Compatible with NTAG 424 DNA (both variants)
- Flask-based REST API

**Demo:** https://sdm.nfcdeveloper.com/

**Docker Usage:**
```bash
docker run \
  -p 5000:80 \
  -e MASTER_KEY=00000000000000000000000000000000 \
  icedevml/sdm-backend:latest
```

### 5.2 Python NTAG424 Libraries
- **ntag424_python** (luminox93) - Updated recently
- Implements NTAG424 operations in Python
- Can be referenced for algorithm implementation

---

## 6. APDU Command Reference

### Complete APDU Command Set

#### ISO/IEC 7816-4 Commands
```
// Select Application
00 A4 04 00 07 D2760000850101 00

// Select NDEF File
00 A4 00 00 02 E104 00

// Read Binary
00 B0 [offset] [length]

// Update Binary
00 D6 00 00 [lc] [ndefLength] [ndefMessage]
```

#### NTAG424 DNA Native Commands
```
// AuthEv2First (Part 1)
90 71 00 00 05 [keyNo] 0300000000

// AuthEv2First (Part 2)
90 AF 00 00 20 [RndA||RndB'] 00

// AuthEv2NonFirst (Part 1)
90 77 00 00 01 [keyNo] 00

// Change Key
90 C4 00 00 [lc] [keyNo] [encryptedKeyData] [MAC] 00

// Change File Settings
90 5F 00 00 [lc] [fileNo] [encryptedSettings] [MAC] 00

// Get Card UID
90 51 00 00 08 [MAC] 00

// Get Version (3-part command)
90 60 00 00 00  // Part 1
90 AF 00 00 00  // Part 2
90 AF 00 00 00  // Part 3

// Get Key Version
90 64 00 00 01 [keyNo] 00

// Read Data
90 AD 00 00 07 [fileNo] [offset] [length] 00

// Set Configuration
90 5C 00 00 [lc] [option] [encryptedData] [MAC] 00
```

#### File Settings Structure
```
Byte 0: File Option (0x40 = SDM enabled)
Byte 1-2: Access Rights (0x00E0 = default bolt card)
Byte 3: SDM Features (0xC1 = UID + Counter + ASCII)
Byte 4-5: SDM Access Rights (0xFF12)
Byte 6-8: PICC Data Offset (3 bytes, little-endian)
Byte 9-11: MAC Offset (3 bytes, little-endian)
Byte 12-14: MAC Input Offset (3 bytes, little-endian)
```

---

## 7. Best Practices for NTAG424 DNA Programming

### Security Considerations
1. **Key Management:**
   - Generate cryptographically secure random keys
   - Never use default keys (all zeros) in production
   - Store keys securely in encrypted storage
   - Implement key rotation policies

2. **Communication Security:**
   - Always authenticate before sensitive operations
   - Use CommMode.FULL for encrypted communication
   - Verify CMAC on all responses
   - Implement replay attack protection (use counters)

3. **Card Privacy:**
   - Enable UID randomization for privacy (irreversible)
   - Use SDM to avoid exposing raw UID
   - Configure appropriate access rights

### Implementation Best Practices

1. **Error Handling:**
   - Check SW1/SW2 status codes on every command
   - Implement timeouts for NFC operations
   - Handle card removal gracefully
   - Provide user feedback during long operations

2. **Session Management:**
   - Maintain session state (TI, command counter)
   - Increment command counter for each command
   - Reset session on authentication failure

3. **Testing:**
   - Test with default keys first
   - Verify PICC data and CMAC values
   - Test card removal/reattachment scenarios
   - Validate URL generation before deployment

4. **Platform Specifics:**
   - **Android:** Use IsoDep.transceive() for raw APDU
   - **iOS:** Use sendCommandAPDUIOS() with proper formatting
   - Handle response format differences between platforms

---

## 8. Implementation Roadmap for Our Project

### Phase 1: Basic NFC Communication
- [ ] Integrate react-native-nfc-manager
- [ ] Implement basic tag detection
- [ ] Test IsoDep transceive with simple commands
- [ ] Read NDEF messages from existing cards

### Phase 2: NTAG424 Authentication
- [ ] Port CMAC implementation from Cmac.js
- [ ] Implement AuthEv2First protocol
- [ ] Handle session key generation
- [ ] Test with default keys

### Phase 3: Card Programming
- [ ] Implement ISO Select commands
- [ ] Write NDEF message function
- [ ] Change file settings for SDM/SUN
- [ ] Configure PICC offset and MAC offset

### Phase 4: Key Management
- [ ] Implement ChangeKey command
- [ ] Generate secure random keys
- [ ] Store keys in React Native secure storage
- [ ] Implement key change UI/UX

### Phase 5: Testing & Validation
- [ ] Validate PICC data encryption
- [ ] Test CMAC calculation
- [ ] Verify cards work with Bolt Card service
- [ ] Test with Breez wallet POS

### Alternative: Use react-native-ntag-424 Library
- Evaluate using the existing library instead of building from scratch
- Pros: Faster implementation, maintained code
- Cons: Less control, potential bugs in library
- **Recommendation:** Start with library, customize as needed

---

## 9. Key Resources & Documentation

### Official NXP Documentation
- **NTAG424 DNA Datasheet:** NT4H2421Gx.pdf (included in boltcard docs)
- **Application Note AN12196:** "NTAG 424 DNA and NTAG 424 DNA TagTamper features and hints"

### GitHub Repositories
1. **boltcard/bolt-nfc-android-app** - Complete working implementation
2. **morozj01/react-native-ntag-424** - React Native library
3. **nfc-developer/sdm-backend** - Python backend for validation
4. **ashurbeyli/ntag424-nodejs** - Node.js validation library
5. **MxAshUp/ntag424-js** - JavaScript NTAG424 utilities

### NPM Packages
- react-native-nfc-manager (3.17.1)
- react-native-ntag-424 (1.0.2)
- ntag424-nodejs (1.0.0)
- react-native-quick-crypto (latest)

### Community Resources
- **Bolt Card Telegram:** https://t.me/bolt_card
- **NFC Developer:** https://nfcdeveloper.com/tag-app/tutorial/

---

## 10. Critical Code Snippets to Port

### From Ntag424.js - Platform-Specific APDU Sending
```javascript
Ntag424.sendAPDUCommand = async function (commandBytes) {
  const response = Platform.OS === 'ios'
    ? await NfcManager.sendCommandAPDUIOS(commandBytes)
    : await NfcManager.transceive(commandBytes);

  // Normalize response format
  var newResponse = response;
  if (Platform.OS == 'android') {
    newResponse = {};
    newResponse.response = response.slice(0, -2);
    newResponse.sw1 = response.slice(-2, -1);
    newResponse.sw2 = response.slice(-1);
  }
  return newResponse;
};
```

### CMAC Truncation (Bolt Card Specific)
```javascript
// Truncate MAC to 8 bytes by keeping every other byte
const truncatedMacBytes = hexToBytes(commandMacHex).filter(function(element, index) {
  return (index + 1) % 2 === 0;
});
```

### Session Key Derivation (SV1/SV2)
```javascript
// Post-authentication session vector
var WordArray = CryptoJS.lib.WordArray;
const xor = CryptoJS.ext.xor(
  new WordArray.init(hexToBytes(RndA.slice(4, 16))),
  new WordArray.init(hexToBytes(RndB.slice(0, 12)))
);
let svPost = RndA.slice(0, 4) + bytesToHex(xor.words) + RndB.slice(12, 32) + RndA.slice(16, 32);

// Encryption key: SV1 = A5 5A 00 01 00 80 || svPost
let sv1 = 'A55A00010080' + svPost;
const sesAuthEnc = CryptoJS.CMAC(key, CryptoJS.enc.Hex.parse(sv1));

// MAC key: SV2 = 5A A5 00 01 00 80 || svPost
let sv2 = '5AA500010080' + svPost;
const sesAuthMac = CryptoJS.CMAC(key, CryptoJS.enc.Hex.parse(sv2));
```

---

## Summary & Recommendations

### ✅ What We Found
1. **Complete working React Native implementation** in boltcard/bolt-nfc-android-app
2. **Existing React Native library** (react-native-ntag-424) ready to use
3. **Full APDU command sequences** documented and implemented
4. **CMAC implementation** ready to port
5. **Manual programming guide** with step-by-step instructions
6. **Multiple validation libraries** in Python/Node.js for reference

### 🎯 Recommended Approach

**Option A: Use Existing Library (FASTER)**
- Install react-native-ntag-424
- Configure react-native-nfc-manager
- Use provided API for card programming
- Customize UI/UX for our app

**Option B: Build from Scratch (MORE CONTROL)**
- Port Ntag424.js and Cmac.js from boltcard app
- Adapt for our specific use case
- Full control over implementation
- Better understanding of protocol

### 🚀 Immediate Next Steps
1. Install and test react-native-nfc-manager with basic NFC reading
2. Try react-native-ntag-424 library with test cards
3. If library works well, use it; otherwise port from boltcard app
4. Set up test environment with blank NTAG424 DNA cards
5. Implement card programming UI based on found implementations

---

**Research completed:** November 25, 2025
**Last updated:** This document
