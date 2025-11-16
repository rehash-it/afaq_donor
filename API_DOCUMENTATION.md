# Afaq Donor API Documentation

## Table of Contents

1. [Authentication API](#authentication-api)
2. [Currency API](#currency-api)
3. [Payment API](#payment-api)
4. [Error Codes](#error-codes)
5. [Webhook Integration](#webhook-integration)

---

## Authentication API

### Register User

Create a new user account.

**Endpoint:** `POST /api/auth/register`

**Request Body:**
```json
{
  "email": "john.doe@example.com",
  "password": "SecurePassword123!",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+251912345678"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid-v4",
      "email": "john.doe@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "phone": "+251912345678",
      "role": "donor",
      "isVerified": false,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Validation Rules:**
- `email`: Must be a valid email address
- `password`: Minimum 8 characters
- `firstName`: Required, non-empty string
- `lastName`: Required, non-empty string
- `phone`: Optional, valid mobile phone number

---

### Login User

Authenticate and receive access tokens.

**Endpoint:** `POST /api/auth/login`

**Request Body:**
```json
{
  "email": "john.doe@example.com",
  "password": "SecurePassword123!"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid-v4",
      "email": "john.doe@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "donor",
      "isVerified": false
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response:** `401 Unauthorized`
```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Invalid email or password"
  }
}
```

---

### Get Current User

Retrieve the authenticated user's profile.

**Endpoint:** `GET /api/auth/me`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "uuid-v4",
    "email": "john.doe@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "phone": "+251912345678",
    "role": "donor",
    "isVerified": false,
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

---

### Refresh Token

Get a new access token using a refresh token.

**Endpoint:** `POST /api/auth/refresh`

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### Verify Email

Verify user's email address.

**Endpoint:** `POST /api/auth/verify-email`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "verificationCode": "123456"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "message": "Email verified successfully"
  }
}
```

---

### Logout

Logout the current user (client-side token removal in mock mode).

**Endpoint:** `POST /api/auth/logout`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "message": "Logged out successfully"
  }
}
```

---

## Currency API

### Get All Currencies

Retrieve all active currencies.

**Endpoint:** `GET /api/currency`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "code": "ETB",
      "name": "Ethiopian Birr",
      "symbol": "Br",
      "exchangeRate": 1.0,
      "isActive": true
    },
    {
      "code": "USD",
      "name": "US Dollar",
      "symbol": "$",
      "exchangeRate": 0.018,
      "isActive": true
    },
    {
      "code": "EUR",
      "name": "Euro",
      "symbol": "€",
      "exchangeRate": 0.017,
      "isActive": true
    }
  ]
}
```

---

### Get Currency by Code

Retrieve a specific currency by its code.

**Endpoint:** `GET /api/currency/:code`

**Example:** `GET /api/currency/USD`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "code": "USD",
    "name": "US Dollar",
    "symbol": "$",
    "exchangeRate": 0.018,
    "isActive": true
  }
}
```

---

### Get Exchange Rates

Get exchange rates for all currencies relative to a base currency.

**Endpoint:** `GET /api/currency/rates?base=ETB`

**Query Parameters:**
- `base` (optional): Base currency code. Default: `ETB`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "baseCurrency": "ETB",
    "rates": {
      "USD": 0.018,
      "EUR": 0.017,
      "GBP": 0.014
    },
    "timestamp": "2024-01-15T10:30:00.000Z"
  }
}
```

---

### Convert Currency

Convert an amount from one currency to another.

**Endpoint:** `POST /api/currency/convert`

**Request Body:**
```json
{
  "amount": 1000,
  "fromCurrency": "ETB",
  "toCurrency": "USD"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "amount": 1000,
    "fromCurrency": "ETB",
    "toCurrency": "USD",
    "convertedAmount": 18.00,
    "exchangeRate": 0.018
  }
}
```

---

### Create/Update Currency (Admin)

Create a new currency or update an existing one.

**Endpoint:** `PUT /api/currency`

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Request Body:**
```json
{
  "code": "SAR",
  "name": "Saudi Riyal",
  "symbol": "SR",
  "exchangeRate": 0.068,
  "isActive": true
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "code": "SAR",
    "name": "Saudi Riyal",
    "symbol": "SR",
    "exchangeRate": 0.068,
    "isActive": true
  }
}
```

---

### Update Exchange Rate (Admin)

Update the exchange rate for a specific currency.

**Endpoint:** `PATCH /api/currency/:code/rate`

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Request Body:**
```json
{
  "rate": 0.019
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "code": "USD",
    "name": "US Dollar",
    "symbol": "$",
    "exchangeRate": 0.019,
    "isActive": true
  }
}
```

---

### Activate/Deactivate Currency (Admin)

Enable or disable a currency.

**Endpoint:** `PATCH /api/currency/:code/active`

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Request Body:**
```json
{
  "isActive": false
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "code": "GBP",
    "name": "British Pound",
    "symbol": "£",
    "exchangeRate": 0.014,
    "isActive": false
  }
}
```

---

### Bulk Update Rates (Admin)

Update exchange rates for multiple currencies at once.

**Endpoint:** `POST /api/currency/bulk-update-rates`

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Request Body:**
```json
{
  "rates": [
    { "code": "USD", "rate": 0.019 },
    { "code": "EUR", "rate": 0.018 },
    { "code": "GBP", "rate": 0.015 }
  ]
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "code": "USD",
      "name": "US Dollar",
      "symbol": "$",
      "exchangeRate": 0.019,
      "isActive": true
    },
    {
      "code": "EUR",
      "name": "Euro",
      "symbol": "€",
      "exchangeRate": 0.018,
      "isActive": true
    }
  ]
}
```

---

## Payment API

### Create Payment

Initiate a new payment.

**Endpoint:** `POST /api/payment/create`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "amount": 500,
  "currency": "ETB",
  "campaignId": "campaign-uuid",
  "description": "Donation for education program"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "id": "payment-uuid",
    "transactionId": "TXN-1705315800000-abc123",
    "amount": 500,
    "currency": "ETB",
    "status": "processing",
    "paymentMethod": "telebirr",
    "donorId": "user-uuid",
    "campaignId": "campaign-uuid",
    "description": "Donation for education program",
    "metadata": {
      "amountInETB": 500,
      "originalCurrency": "ETB",
      "telebirrPrepayId": "MOCK-PREPAY-xyz789"
    },
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

---

### Get My Payments

Retrieve all payments for the authenticated user.

**Endpoint:** `GET /api/payment/my-payments`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "id": "payment-uuid-1",
      "transactionId": "TXN-001",
      "amount": 500,
      "currency": "ETB",
      "status": "completed",
      "paymentMethod": "telebirr",
      "campaignId": "campaign-uuid",
      "createdAt": "2024-01-15T10:30:00.000Z"
    },
    {
      "id": "payment-uuid-2",
      "transactionId": "TXN-002",
      "amount": 1000,
      "currency": "USD",
      "status": "pending",
      "paymentMethod": "telebirr",
      "createdAt": "2024-01-15T11:00:00.000Z"
    }
  ]
}
```

---

### Get Payment by ID

Retrieve details of a specific payment.

**Endpoint:** `GET /api/payment/:id`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "payment-uuid",
    "transactionId": "TXN-1705315800000-abc123",
    "amount": 500,
    "currency": "ETB",
    "status": "completed",
    "paymentMethod": "telebirr",
    "donorId": "user-uuid",
    "campaignId": "campaign-uuid",
    "description": "Donation for education program",
    "metadata": {
      "telebirrTradeNo": "TELEBIRR-123456789",
      "completedAt": "2024-01-15T10:35:00.000Z"
    },
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:35:00.000Z"
  }
}
```

---

### Verify Payment

Verify the current status of a payment with Telebirr.

**Endpoint:** `GET /api/payment/:id/verify`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "payment-uuid",
    "status": "completed",
    "transactionId": "TXN-1705315800000-abc123",
    "metadata": {
      "lastVerifiedAt": "2024-01-15T10:40:00.000Z",
      "telebirrQueryData": {
        "tradeStatus": "TRADE_SUCCESS"
      }
    }
  }
}
```

---

### Cancel Payment

Cancel a pending or processing payment.

**Endpoint:** `POST /api/payment/:id/cancel`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "payment-uuid",
    "status": "cancelled",
    "metadata": {
      "cancelledAt": "2024-01-15T10:45:00.000Z",
      "cancelledBy": "user-uuid"
    }
  }
}
```

---

### Get Payment Statistics

Get payment statistics for the authenticated user or campaign.

**Endpoint:** `GET /api/payment/stats?campaignId=campaign-uuid`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Query Parameters:**
- `campaignId` (optional): Filter by campaign ID

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "totalAmount": 15000,
    "totalTransactions": 30,
    "successfulTransactions": 28,
    "failedTransactions": 2
  }
}
```

---

### Refund Payment (Admin)

Process a refund for a completed payment.

**Endpoint:** `POST /api/payment/:id/refund`

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Request Body:**
```json
{
  "refundAmount": 250,
  "refundReason": "Customer request"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "payment-uuid",
    "status": "completed",
    "metadata": {
      "refundId": "REFUND-uuid",
      "refundAmount": 250,
      "refundReason": "Customer request",
      "refundedAt": "2024-01-15T11:00:00.000Z"
    }
  }
}
```

---

## Webhook Integration

### Telebirr Webhook

Receive payment status updates from Telebirr.

**Endpoint:** `POST /api/payment/webhook/telebirr`

**Request Body:**
```json
{
  "outTradeNo": "TXN-1705315800000-abc123",
  "tradeNo": "TELEBIRR-123456789",
  "totalAmount": "500.00",
  "buyerId": "buyer-uuid",
  "tradeStatus": "TRADE_SUCCESS",
  "notifyTime": "2024-01-15T10:35:00.000Z",
  "sign": "signature-hash-from-telebirr"
}
```

**Trade Status Values:**
- `TRADE_SUCCESS`: Payment completed successfully
- `TRADE_CLOSED`: Payment was closed/cancelled
- `TRADE_FAILED`: Payment failed
- `WAIT_BUYER_PAY`: Waiting for buyer to complete payment

**Response:** `200 OK`
```
success
```

**Error Response:** `200 OK`
```
fail
```

---

## Error Codes

| Code | Status | Description |
|------|--------|-------------|
| `BAD_REQUEST` | 400 | Invalid request parameters |
| `UNAUTHORIZED` | 401 | Authentication required or failed |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `VALIDATION_ERROR` | 422 | Request validation failed |
| `INTERNAL_SERVER_ERROR` | 500 | Server error |
| `TELEBIRR_ERROR` | 400 | Telebirr payment gateway error |

### Error Response Format

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {
      // Additional error details
    }
  }
}
```

---

## Rate Limiting

- Default: 100 requests per 15 minutes per IP
- Configurable via `RATE_LIMIT_WINDOW_MS` and `RATE_LIMIT_MAX_REQUESTS` environment variables

---

## Pagination

For endpoints that return lists (to be implemented):

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 100)

**Response:**
```json
{
  "success": true,
  "data": [...],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 150
  }
}
```

---

## Testing with cURL

### Register and Login
```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "firstName": "Test",
    "lastName": "User"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Create Payment
```bash
curl -X POST http://localhost:3000/api/payment/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "amount": 500,
    "currency": "ETB",
    "description": "Test donation"
  }'
```

### Currency Conversion
```bash
curl -X POST http://localhost:3000/api/currency/convert \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 1000,
    "fromCurrency": "ETB",
    "toCurrency": "USD"
  }'
```

---

For more information, see [README.md](README.md).
