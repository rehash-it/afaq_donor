# Afaq Donor Platform - Mock API

A comprehensive mock API for the Afaq Donor platform with multi-currency support and Telebirr payment gateway integration.

## 🚀 Features

- **Authentication System**
  - User registration and login
  - JWT-based authentication
  - Email verification (mock)
  - Token refresh mechanism

- **Multi-Currency Support**
  - Dynamic currency configuration
  - Real-time currency conversion
  - Support for ETB, USD, EUR, GBP (configurable)
  - Admin-controlled exchange rates

- **Payment Processing**
  - Telebirr payment gateway integration (mock)
  - Payment lifecycle management
  - Webhook handling for payment notifications
  - Payment verification and status tracking
  - Refund support

- **Security**
  - Helmet.js for security headers
  - CORS configuration
  - Password hashing with bcrypt
  - JWT token-based authentication
  - Input validation and sanitization

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd afaq_donor
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Build for production**
   ```bash
   npm run build
   npm start
   ```

## 🌐 API Endpoints

### Base URL
```
http://localhost:3000/api
```

### Authentication Endpoints

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+251912345678"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

#### Refresh Token
```http
POST /api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "<refresh-token>"
}
```

#### Logout
```http
POST /api/auth/logout
Authorization: Bearer <token>
```

### Currency Endpoints

#### Get All Currencies
```http
GET /api/currency
```

#### Get Currency by Code
```http
GET /api/currency/ETB
```

#### Get Exchange Rates
```http
GET /api/currency/rates?base=ETB
```

#### Convert Currency
```http
POST /api/currency/convert
Content-Type: application/json

{
  "amount": 100,
  "fromCurrency": "ETB",
  "toCurrency": "USD"
}
```

#### Create/Update Currency (Admin)
```http
PUT /api/currency
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "code": "SAR",
  "name": "Saudi Riyal",
  "symbol": "SR",
  "exchangeRate": 0.068,
  "isActive": true
}
```

#### Update Exchange Rate (Admin)
```http
PATCH /api/currency/USD/rate
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "rate": 0.019
}
```

#### Bulk Update Rates (Admin)
```http
POST /api/currency/bulk-update-rates
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "rates": [
    { "code": "USD", "rate": 0.019 },
    { "code": "EUR", "rate": 0.017 }
  ]
}
```

### Payment Endpoints

#### Create Payment
```http
POST /api/payment/create
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 100,
  "currency": "ETB",
  "campaignId": "campaign-123",
  "description": "Donation for education"
}
```

#### Get My Payments
```http
GET /api/payment/my-payments
Authorization: Bearer <token>
```

#### Get Payment by ID
```http
GET /api/payment/:id
Authorization: Bearer <token>
```

#### Verify Payment
```http
GET /api/payment/:id/verify
Authorization: Bearer <token>
```

#### Cancel Payment
```http
POST /api/payment/:id/cancel
Authorization: Bearer <token>
```

#### Get Payment Statistics
```http
GET /api/payment/stats
Authorization: Bearer <token>
```

#### Refund Payment (Admin)
```http
POST /api/payment/:id/refund
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "refundAmount": 50,
  "refundReason": "Customer request"
}
```

#### Telebirr Webhook
```http
POST /api/payment/webhook/telebirr
Content-Type: application/json

{
  "outTradeNo": "TXN-123456",
  "tradeNo": "TELEBIRR-789012",
  "totalAmount": "100.00",
  "buyerId": "buyer-123",
  "tradeStatus": "TRADE_SUCCESS",
  "notifyTime": "2024-01-15T10:30:00Z",
  "sign": "signature-hash"
}
```

### Health Check
```http
GET /api/health
```

## 📁 Project Structure

```
afaq_donor/
├── src/
│   ├── config/          # Configuration files
│   │   └── env.ts       # Environment configuration
│   ├── controllers/     # Request handlers
│   │   ├── auth.controller.ts
│   │   ├── currency.controller.ts
│   │   └── payment.controller.ts
│   ├── middleware/      # Express middleware
│   │   ├── auth.middleware.ts
│   │   ├── error.middleware.ts
│   │   └── validation.middleware.ts
│   ├── models/          # Data models (in-memory storage)
│   │   ├── user.model.ts
│   │   ├── currency.model.ts
│   │   └── payment.model.ts
│   ├── routes/          # API routes
│   │   ├── auth.routes.ts
│   │   ├── currency.routes.ts
│   │   ├── payment.routes.ts
│   │   └── index.ts
│   ├── services/        # Business logic
│   │   ├── auth.service.ts
│   │   ├── currency.service.ts
│   │   ├── payment.service.ts
│   │   └── telebirr.service.ts
│   ├── types/           # TypeScript type definitions
│   │   └── index.ts
│   ├── utils/           # Utility functions
│   │   ├── auth.ts
│   │   ├── currency.ts
│   │   └── response.ts
│   ├── app.ts           # Express app configuration
│   └── index.ts         # Application entry point
├── .env                 # Environment variables
├── .env.example         # Environment template
├── .gitignore          # Git ignore rules
├── package.json        # Dependencies and scripts
├── tsconfig.json       # TypeScript configuration
├── CLAUDE.md           # AI assistant guide
└── README.md           # This file
```

## 🔐 Authentication Flow

1. **Register** a new user via `/api/auth/register`
2. **Login** to receive JWT access token and refresh token
3. **Use** the access token in the `Authorization: Bearer <token>` header
4. **Refresh** expired access tokens using the refresh token

## 💰 Payment Flow

1. **Create** a payment via `/api/payment/create`
2. **Receive** Telebirr prepay ID in the response
3. **Redirect** user to Telebirr payment page (in production)
4. **Receive** webhook notification at `/api/payment/webhook/telebirr`
5. **Verify** payment status via `/api/payment/:id/verify`

## 🌍 Currency Management

### Default Currencies

| Code | Name | Symbol | Base Rate (ETB) |
|------|------|--------|-----------------|
| ETB  | Ethiopian Birr | Br | 1.0 (Base) |
| USD  | US Dollar | $ | 0.018 |
| EUR  | Euro | € | 0.017 |
| GBP  | British Pound | £ | 0.014 |

### Adding New Currencies

Admins can add new currencies dynamically via the API:

```http
PUT /api/currency
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "code": "SAR",
  "name": "Saudi Riyal",
  "symbol": "SR",
  "exchangeRate": 0.068,
  "isActive": true
}
```

## 🔧 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment (development/production) | `development` |
| `JWT_SECRET` | Secret key for JWT signing | - |
| `JWT_EXPIRES_IN` | Access token expiry | `7d` |
| `MOCK_MODE` | Enable mock payment processing | `true` |
| `DEFAULT_CURRENCY` | Default currency code | `ETB` |
| `SUPPORTED_CURRENCIES` | Comma-separated currency codes | `ETB,USD,EUR` |
| `TELEBIRR_APP_ID` | Telebirr application ID | - |
| `TELEBIRR_APP_KEY` | Telebirr application key | - |
| `TELEBIRR_MERCHANT_ID` | Telebirr merchant ID | - |

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm test -- --coverage
```

## 📝 Scripts

```bash
# Development mode with hot reload
npm run dev

# Build TypeScript to JavaScript
npm run build

# Run production server
npm start

# Lint code
npm run lint

# Format code
npm run format
```

## 🚀 Deployment

### Production Checklist

- [ ] Update `JWT_SECRET` to a strong, random value
- [ ] Set `NODE_ENV=production`
- [ ] Configure real Telebirr credentials
- [ ] Set `MOCK_MODE=false` for real payment processing
- [ ] Configure appropriate CORS origins
- [ ] Set up database for persistent storage
- [ ] Configure logging and monitoring
- [ ] Set up SSL/TLS certificates
- [ ] Configure rate limiting

## 🔄 Migration to Mono Repo

This mock API is designed to be easily integrated into the main mono repository:

1. **Replace in-memory models** with actual database models
2. **Update Telebirr service** to use real API endpoints
3. **Integrate with existing auth** system from mono repo
4. **Update environment configuration** to match mono repo structure
5. **Migrate routes** to mono repo API structure

## 🛡️ Security Considerations

- All passwords are hashed using bcrypt
- JWT tokens are used for authentication
- Input validation on all endpoints
- CORS configured for allowed origins
- Helmet.js for security headers
- SQL injection prevention (when using DB)
- XSS protection through input sanitization

## 📚 API Response Format

### Success Response
```json
{
  "success": true,
  "data": {
    // Response data
  }
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Error description",
    "details": {}
  }
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

MIT License - see LICENSE file for details

## 📧 Support

For questions or issues, please open an issue on GitHub.

---

**Note**: This is a mock API for development purposes. In production, replace in-memory storage with a proper database and configure real payment gateway credentials.
