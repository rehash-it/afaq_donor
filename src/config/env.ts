import dotenv from 'dotenv';

dotenv.config();

export const config = {
  // Server
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  apiBaseUrl: process.env.API_BASE_URL || 'http://localhost:3000',

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'default-secret-change-me',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  },

  // Telebirr
  telebirr: {
    appId: process.env.TELEBIRR_APP_ID || 'mock-app-id',
    appKey: process.env.TELEBIRR_APP_KEY || 'mock-app-key',
    publicKey: process.env.TELEBIRR_PUBLIC_KEY || 'mock-public-key',
    merchantId: process.env.TELEBIRR_MERCHANT_ID || 'mock-merchant-id',
    apiUrl: process.env.TELEBIRR_API_URL || 'https://api.telebirr.com/v1',
    notifyUrl: process.env.TELEBIRR_NOTIFY_URL || 'http://localhost:3000/api/payment/webhook/telebirr',
  },

  // Currency
  currency: {
    default: process.env.DEFAULT_CURRENCY || 'ETB',
    supported: (process.env.SUPPORTED_CURRENCIES || 'ETB,USD,EUR').split(','),
  },

  // CORS
  cors: {
    origin: (process.env.CORS_ORIGIN || 'http://localhost:3000').split(','),
  },

  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  },

  // Mock Mode
  mockMode: process.env.MOCK_MODE === 'true',
};
