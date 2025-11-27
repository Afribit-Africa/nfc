// API Configuration
// Use your local IP address for testing on physical devices
// Find your IP with: ipconfig (Windows) or ifconfig (Mac/Linux)
export const API_BASE_URL = __DEV__
  ? 'http://192.168.100.29:3001/api'
  : 'https://your-production-api.com/api';

// NFC Configuration
export const NFC_TIMEOUT = 10000; // 10 seconds
export const CARD_UID_LENGTH = 7; // NTAG424 DNA UID is 7 bytes

// NTAG424 DNA Configuration
export const NTAG424_APDU = {
  // File numbers
  FILE_CC: 0x01,
  FILE_NDEF: 0x02,
  FILE_PROPRIETARY: 0x03,

  // Commands
  SELECT_APPLICATION: '90A40000',
  AUTHENTICATE: '90AA0000',
  CHANGE_FILE_SETTINGS: '905F0000',
  WRITE_DATA: '908D0000',
  READ_DATA: '90BD0000',

  // Key numbers
  KEY_APP_MASTER: 0x00,
  KEY_SDMMAC: 0x01,
  KEY_SDMENC: 0x02,
  KEY_FILEMAC: 0x03,
  KEY_FILEENC: 0x04,
};

// Card limits
export const DEFAULT_CARD_LIMIT = 0.01; // 0.01 BTC = 1,000,000 sats
