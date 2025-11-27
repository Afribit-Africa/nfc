import axios, { AxiosInstance } from 'axios';
import { decrypt } from '../utils/encryption';

export interface BTCPayStoreResponse {
  id: string;
  name: string;
  website?: string;
  defaultCurrency: string;
}

export interface BoltCardRequest {
  cardUid: string;
  k0: string;
  k1: string;
  k2: string;
  k3: string;
  k4: string;
}

export interface BoltCardResponse {
  cardUid: string;
  lnurlw: string;
  status: string;
}

export interface PullPaymentRequest {
  name: string;
  amount: number;
  currency: string;
  period?: number;
  BOLT11Expiration?: number;
}

export interface PullPaymentResponse {
  id: string;
  name: string;
  amount: string;
  currency: string;
  viewLink: string;
}

export interface LNURLWithdrawResponse {
  lnurlw: string;
  pullPaymentId: string;
}

export class BTCPayService {
  private client: AxiosInstance;
  private baseURL: string;

  constructor(apiKey: string, baseURL?: string) {
    this.baseURL = baseURL || process.env.BTCPAY_URL || 'https://pay.afribit.africa';

    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Authorization': `token ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });
  }

  /**
   * Create a new store in BTCPay Server
   */
  async createStore(name: string): Promise<BTCPayStoreResponse> {
    try {
      const response = await this.client.post('/api/v1/stores', {
        name,
        defaultCurrency: 'USD',
      });
      return response.data;
    } catch (error: any) {
      console.error('BTCPay createStore error:', error.response?.data || error.message);
      throw new Error(`Failed to create store: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Link Lightning node to store using Blink connection string
   */
  async linkLightningNode(storeId: string, connectionString: string): Promise<void> {
    try {
      await this.client.put(`/api/v1/stores/${storeId}/lightning/BTC`, {
        connectionString,
        enabled: true,
      });
    } catch (error: any) {
      console.error('BTCPay linkLightningNode error:', error.response?.data || error.message);
      throw new Error(`Failed to link Lightning node: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Create a pull payment for LNURL-withdraw
   * This replaces the need for Bolt Card Factory plugin
   */
  async createPullPayment(storeId: string, request: PullPaymentRequest): Promise<PullPaymentResponse> {
    try {
      const response = await this.client.post(`/api/v1/stores/${storeId}/pull-payments`, {
        name: request.name,
        amount: request.amount.toString(),
        currency: request.currency,
        period: request.period || null,
        BOLT11Expiration: '365.00:00:00', // 365 days in BTCPay timespan format
        autoApproveClaims: true,
      });
      return response.data;
    } catch (error: any) {
      console.error('BTCPay createPullPayment error:', error.response?.data || error.message);
      throw new Error(`Failed to create pull payment: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Create LNURL-withdraw for a Bolt Card
   * Returns the LNURL that will be written to the NFC card
   */
  async createLNURLWithdraw(storeId: string, cardUid: string, maxAmount: number = 1000000): Promise<LNURLWithdrawResponse> {
    try {
      // Create a pull payment specifically for this card
      const pullPayment = await this.createPullPayment(storeId, {
        name: `Bolt Card ${cardUid.substring(0, 8)}`,
        amount: maxAmount,
        currency: 'BTC',
      });

      // Generate LNURL-withdraw link
      const lnurlw = `${this.baseURL}/pull-payments/${pullPayment.id}/lnurl`;

      return {
        lnurlw,
        pullPaymentId: pullPayment.id,
      };
    } catch (error: any) {
      console.error('BTCPay createLNURLWithdraw error:', error.response?.data || error.message);
      throw new Error(`Failed to create LNURL-withdraw: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Get pull payment details and balance
   */
  async getPullPayment(pullPaymentId: string): Promise<any> {
    try {
      const response = await this.client.get(`/api/v1/pull-payments/${pullPaymentId}`);
      return response.data;
    } catch (error: any) {
      console.error('BTCPay getPullPayment error:', error.response?.data || error.message);
      throw new Error(`Failed to get pull payment: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Archive (disable) a pull payment / card
   */
  async archivePullPayment(pullPaymentId: string): Promise<void> {
    try {
      await this.client.delete(`/api/v1/pull-payments/${pullPaymentId}`);
    } catch (error: any) {
      console.error('BTCPay archivePullPayment error:', error.response?.data || error.message);
      throw new Error(`Failed to archive pull payment: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * @deprecated Use createLNURLWithdraw instead - plugin not accessible via API
   */
  async createFactory(storeId: string, factoryName: string): Promise<{ factoryId: string }> {
    throw new Error('Factory creation via plugin API not available. Use createLNURLWithdraw instead.');
  }

  /**
   * @deprecated Use createLNURLWithdraw instead - plugin not accessible via API
   */
  async registerCard(factoryId: string, cardData: BoltCardRequest): Promise<BoltCardResponse> {
    throw new Error('Card registration via plugin API not available. Use createLNURLWithdraw instead.');
  }

  /**
   * Get card balance using pull payment ID
   */
  async getCardBalance(pullPaymentId: string): Promise<{ balance: number; limit: number }> {
    try {
      const pullPayment = await this.getPullPayment(pullPaymentId);
      return {
        balance: parseFloat(pullPayment.amount) - parseFloat(pullPayment.claimed || '0'),
        limit: parseFloat(pullPayment.amount),
      };
    } catch (error: any) {
      console.error('BTCPay getCardBalance error:', error.response?.data || error.message);
      throw new Error(`Failed to get card balance: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Reset/disable a card by archiving its pull payment
   */
  async resetCard(pullPaymentId: string): Promise<void> {
    try {
      await this.archivePullPayment(pullPaymentId);
    } catch (error: any) {
      console.error('BTCPay resetCard error:', error.response?.data || error.message);
      throw new Error(`Failed to reset card: ${error.response?.data?.message || error.message}`);
    }
  }
}

/**
 * Create BTCPay service instance from encrypted API key
 */
export function createBTCPayService(encryptedApiKey: string): BTCPayService {
  const apiKey = decrypt(encryptedApiKey);
  return new BTCPayService(apiKey);
}
