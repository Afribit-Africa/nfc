import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = '@afribit_auth_token';
const MERCHANT_KEY = '@afribit_merchant';
const API_URL_KEY = '@afribit_api_url';

export const StorageService = {
  // Auth Token
  async saveToken(token: string): Promise<void> {
    await AsyncStorage.setItem(TOKEN_KEY, token);
  },

  async getToken(): Promise<string | null> {
    return await AsyncStorage.getItem(TOKEN_KEY);
  },

  async removeToken(): Promise<void> {
    await AsyncStorage.removeItem(TOKEN_KEY);
  },

  // Merchant Data
  async saveMerchant(merchant: any): Promise<void> {
    await AsyncStorage.setItem(MERCHANT_KEY, JSON.stringify(merchant));
  },

  async getMerchant(): Promise<any | null> {
    const data = await AsyncStorage.getItem(MERCHANT_KEY);
    return data ? JSON.parse(data) : null;
  },

  async removeMerchant(): Promise<void> {
    await AsyncStorage.removeItem(MERCHANT_KEY);
  },

  // API URL
  async saveApiUrl(url: string): Promise<void> {
    await AsyncStorage.setItem(API_URL_KEY, url);
  },

  async getApiUrl(): Promise<string | null> {
    return await AsyncStorage.getItem(API_URL_KEY);
  },

  // Clear All
  async clearAll(): Promise<void> {
    await AsyncStorage.multiRemove([TOKEN_KEY, MERCHANT_KEY]);
  },
};
