import NfcManager, { NfcTech, Ndef, NfcEvents } from 'react-native-nfc-manager';
import { Platform } from 'react-native';
import { NFCTag } from '@/types';
import { NFC_TIMEOUT, CARD_UID_LENGTH } from '@/config/constants';

export class NFCService {
  private static instance: NFCService;
  private isInitialized = false;

  private constructor() {}

  static getInstance(): NFCService {
    if (!NFCService.instance) {
      NFCService.instance = new NFCService();
    }
    return NFCService.instance;
  }

  /**
   * Initialize NFC Manager
   */
  async initialize(): Promise<boolean> {
    try {
      if (this.isInitialized) {
        return true;
      }

      const supported = await NfcManager.isSupported();
      if (!supported) {
        throw new Error('NFC not supported on this device');
      }

      await NfcManager.start();
      this.isInitialized = true;
      return true;
    } catch (error) {
      console.error('NFC initialization error:', error);
      return false;
    }
  }

  /**
   * Check if NFC is enabled
   */
  async isEnabled(): Promise<boolean> {
    try {
      return await NfcManager.isEnabled();
    } catch (error) {
      console.error('NFC isEnabled error:', error);
      return false;
    }
  }

  /**
   * Scan NFC tag and read UID
   */
  async scanTag(): Promise<NFCTag> {
    try {
      if (!this.isInitialized) {
        await this.initialize();
      }

      // Request NFC technology
      await NfcManager.requestTechnology(NfcTech.IsoDep, {
        alertMessage: 'Hold your phone near the NFC card',
      });

      // Get tag info
      const tag = await NfcManager.getTag();

      if (!tag || !tag.id) {
        throw new Error('Failed to read NFC tag');
      }

      // Convert UID to hex string
      const uid = this.bytesToHex(tag.id);

      console.log('NFC Tag detected:', { uid, techTypes: tag.techTypes });

      return {
        id: uid,
        techTypes: tag.techTypes || [],
        isoDep: tag,
      };
    } catch (error: any) {
      console.error('NFC scan error:', error);
      throw new Error(error.message || 'Failed to scan NFC tag');
    } finally {
      await this.cancelScan();
    }
  }

  /**
   * Write LNURL to NTAG424 card
   * This is a simplified version - full NTAG424 implementation will be added
   */
  async writeCard(lnurl: string, keys: { k0: string; k1: string; k2: string }): Promise<void> {
    try {
      if (!this.isInitialized) {
        await this.initialize();
      }

      // Request NFC technology
      await NfcManager.requestTechnology(NfcTech.Ndef, {
        alertMessage: 'Hold your phone near the card to write',
      });

      // Create NDEF message with LNURL
      const urlRecord = Ndef.uriRecord(lnurl);
      const message = [urlRecord];

      // Write to tag
      await NfcManager.ndefHandler.writeNdefMessage(message);

      console.log('LNURL written to card successfully');
    } catch (error: any) {
      console.error('NFC write error:', error);
      throw new Error(error.message || 'Failed to write to NFC card');
    } finally {
      await this.cancelScan();
    }
  }

  /**
   * Cancel ongoing NFC operation
   */
  async cancelScan(): Promise<void> {
    try {
      await NfcManager.cancelTechnologyRequest();
    } catch (error) {
      // Ignore cancellation errors
    }
  }

  /**
   * Convert byte array to hex string
   */
  private bytesToHex(bytes: number[] | string): string {
    if (typeof bytes === 'string') {
      return bytes;
    }
    return bytes.map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  /**
   * Convert hex string to byte array
   */
  private hexToBytes(hex: string): number[] {
    const bytes = [];
    for (let i = 0; i < hex.length; i += 2) {
      bytes.push(parseInt(hex.substr(i, 2), 16));
    }
    return bytes;
  }

  /**
   * Generate random hex string (for keys)
   */
  generateRandomHex(length: number): string {
    const bytes = new Uint8Array(length);
    for (let i = 0; i < length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(bytes)
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
  }
}

export const nfcService = NFCService.getInstance();
