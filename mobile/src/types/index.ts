export interface Merchant {
  id: string;
  email: string;
  businessName?: string;
  btcpayStoreId?: string;
  blinkWalletIdBTC?: string;
  blinkWalletIdUSD?: string;
  isActive: boolean;
}

export interface Card {
  id: string;
  cardUid: string;
  lnurlw: string;
  pullPaymentId?: string;
  status: 'pending' | 'active' | 'disabled' | 'failed';
  lastUsedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CardBalance {
  cardUid: string;
  balance: number;
  limit: number;
}

export interface AuthTokens {
  token: string;
  expiresAt: Date;
}

export interface NFCTag {
  id: string; // Card UID in hex
  techTypes: string[];
  isoDep?: any;
}
