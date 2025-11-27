import axios, { AxiosInstance } from 'axios';
import { decrypt } from '../utils/encryption';

export interface BlinkWallet {
  id: string;
  walletCurrency: 'BTC' | 'USD';
  balance: number;
}

export interface BlinkAccountInfo {
  id: string;
  defaultAccount: {
    wallets: BlinkWallet[];
  };
}

export class BlinkService {
  private client: AxiosInstance;

  constructor(apiKey: string, apiUrl?: string) {
    const baseURL = apiUrl || process.env.BLINK_API_URL || 'https://api.blink.sv/graphql';

    this.client = axios.create({
      baseURL,
      headers: {
        'Content-Type': 'application/json',
        'X-API-KEY': apiKey,
      },
      timeout: 30000,
    });
  }

  /**
   * Execute a GraphQL query
   */
  private async query<T>(query: string, variables?: any): Promise<T> {
    try {
      const response = await this.client.post('', {
        query,
        variables,
      });

      if (response.data.errors) {
        throw new Error(response.data.errors[0].message);
      }

      return response.data.data;
    } catch (error: any) {
      console.error('Blink query error:', error.response?.data || error.message);
      throw new Error(`Blink API error: ${error.response?.data?.errors?.[0]?.message || error.message}`);
    }
  }

  /**
   * Get account information and wallets
   */
  async getAccountInfo(): Promise<BlinkAccountInfo> {
    const query = `
      query Me {
        me {
          id
          defaultAccount {
            wallets {
              id
              walletCurrency
              balance
            }
          }
        }
      }
    `;

    const data = await this.query<{ me: BlinkAccountInfo }>(query);
    return data.me;
  }

  /**
   * Get specific wallet by ID
   */
  async getWallet(walletId: string): Promise<BlinkWallet> {
    const accountInfo = await this.getAccountInfo();
    const wallet = accountInfo.defaultAccount.wallets.find(w => w.id === walletId);

    if (!wallet) {
      throw new Error(`Wallet ${walletId} not found`);
    }

    return wallet;
  }

  /**
   * Create Lightning invoice
   */
  async createInvoice(walletId: string, amount: number, memo?: string): Promise<{ invoice: string; paymentHash: string }> {
    const query = `
      mutation LnInvoiceCreate($input: LnInvoiceCreateInput!) {
        lnInvoiceCreate(input: $input) {
          invoice {
            paymentRequest
            paymentHash
          }
          errors {
            message
          }
        }
      }
    `;

    const variables = {
      input: {
        walletId,
        amount,
        memo: memo || 'Afribit NFC Card',
      },
    };

    const data = await this.query<any>(query, variables);

    if (data.lnInvoiceCreate.errors?.length > 0) {
      throw new Error(data.lnInvoiceCreate.errors[0].message);
    }

    return {
      invoice: data.lnInvoiceCreate.invoice.paymentRequest,
      paymentHash: data.lnInvoiceCreate.invoice.paymentHash,
    };
  }

  /**
   * Validate API key by attempting to fetch account info
   */
  async validateApiKey(): Promise<boolean> {
    try {
      await this.getAccountInfo();
      return true;
    } catch (error) {
      return false;
    }
  }
}

/**
 * Create Blink service instance from encrypted API key
 */
export function createBlinkService(encryptedApiKey: string): BlinkService {
  const apiKey = decrypt(encryptedApiKey);
  return new BlinkService(apiKey);
}
