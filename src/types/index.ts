// User Types
export interface User {
  id: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: 'donor' | 'admin';
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserRegistrationDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

export interface UserLoginDto {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: Omit<User, 'password'>;
  token: string;
  refreshToken: string;
}

// Currency Types
export interface Currency {
  code: string;
  name: string;
  symbol: string;
  exchangeRate: number; // Rate relative to base currency (ETB)
  isActive: boolean;
}

export interface CurrencyConversion {
  amount: number;
  fromCurrency: string;
  toCurrency: string;
  convertedAmount: number;
  exchangeRate: number;
}

// Payment Types
export interface PaymentRequest {
  amount: number;
  currency: string;
  donorId: string;
  campaignId?: string;
  description?: string;
  metadata?: Record<string, any>;
}

export interface Payment {
  id: string;
  transactionId: string;
  amount: number;
  currency: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  paymentMethod: 'telebirr' | 'card' | 'bank_transfer';
  donorId: string;
  campaignId?: string;
  description?: string;
  metadata?: Record<string, any>;
  telebirrData?: TelebirrPaymentData;
  createdAt: Date;
  updatedAt: Date;
}

export interface TelebirrPaymentData {
  outTradeNo: string;
  subject: string;
  totalAmount: string;
  notifyUrl: string;
  returnUrl?: string;
  timeoutExpress?: string;
  nonce: string;
  appId: string;
}

export interface TelebirrPaymentResponse {
  success: boolean;
  data?: {
    prepayId: string;
    rawRequest: string;
  };
  error?: {
    code: string;
    message: string;
  };
}

export interface TelebirrWebhookPayload {
  outTradeNo: string;
  tradeNo: string;
  totalAmount: string;
  buyerId: string;
  tradeStatus: string;
  notifyTime: string;
  sign: string;
}

// Campaign Types (for future use)
export interface Campaign {
  id: string;
  title: string;
  description: string;
  goalAmount: number;
  currency: string;
  currentAmount: number;
  status: 'active' | 'completed' | 'cancelled';
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
  };
}
