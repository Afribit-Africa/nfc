import axios, { AxiosInstance, AxiosError } from 'axios';
import { API_BASE_URL } from '@/config/constants';
import { StorageService } from './storage.service';
import { Merchant, Card, CardBalance, AuthTokens } from '@/types';

export class ApiService {
  private client: AxiosInstance;
  private baseURL: string;

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL;
    this.client = axios.create({
      baseURL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add auth token to requests
    this.client.interceptors.request.use(async (config) => {
      const token = await StorageService.getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Handle auth errors
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        if (error.response?.status === 401) {
          await StorageService.clearAll();
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async register(email: string, password: string): Promise<{ token: string; merchant: Merchant }> {
    const response = await this.client.post('/auth/register', { email, password });
    return response.data;
  }

  async login(email: string, password: string): Promise<{ token: string; merchant: Merchant }> {
    const response = await this.client.post('/auth/login', { email, password });
    return response.data;
  }

  // Merchant endpoints
  async getMerchantProfile(): Promise<Merchant> {
    const response = await this.client.get('/merchant/profile');
    return response.data;
  }

  async configureBlink(apiKey: string): Promise<{ message: string; wallets: any }> {
    const response = await this.client.post('/merchant/configure-blink', { blinkApiKey: apiKey });
    return response.data;
  }

  async configureBTCPay(storeName: string, apiKey: string): Promise<{ message: string; storeId: string; factoryId: string }> {
    const response = await this.client.post('/merchant/configure-btcpay', {
      btcpayApiKey: apiKey,
      storeName,
    });
    return response.data;
  }

  // Card endpoints
  async registerCard(cardData: {
    cardUid: string;
    k0: string;
    k1: string;
    k2: string;
    k3?: string;
    k4?: string;
  }): Promise<{ message: string; card: Card }> {
    const response = await this.client.post('/cards/register', cardData);
    return response.data;
  }

  async getCards(): Promise<{ cards: Card[]; total: number }> {
    const response = await this.client.get('/cards');
    return response.data;
  }

  async getCard(cardId: string): Promise<Card> {
    const response = await this.client.get(`/cards/${cardId}`);
    return response.data;
  }

  async getCardBalance(cardId: string): Promise<CardBalance> {
    const response = await this.client.get(`/cards/${cardId}/balance`);
    return response.data;
  }

  async disableCard(cardId: string): Promise<{ message: string; cardUid: string; status: string }> {
    const response = await this.client.post(`/cards/${cardId}/disable`);
    return response.data;
  }

  // Update base URL
  setBaseURL(url: string): void {
    this.baseURL = url;
    this.client.defaults.baseURL = url;
  }
}

export const apiService = new ApiService();
