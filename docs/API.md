# FlowByte24 REST API Reference

**Version:** 1.0.0  
**Base URL:** `http://localhost:8080/api`

## Authentication
All API requests require authentication via the `Authorization` header.

**Header Format:**
```
Authorization: Bearer <YOUR_ACCESS_TOKEN>
```

---

## Endpoints

### 1. Authentication & System

#### `GET /health`
Check the system status and upstream connectivity.

**Response (200 OK):**
```json
{
  "status": "ok",
  "service": "api-server",
  "manager": {
    "active": "primary",
    "primaryConnected": true,
    "backupConnected": false
  }
}
```

#### `POST /auth/init`
Initialize a new user account with a **3-Day Trial Plan**. Should be called immediately after signup.

**Response (200 OK):**
```json
{
  "status": "ok",
  "subscription": {
    "status": "trial",
    "trial_ends_at": "2024-12-30T10:00:00Z"
  }
}
```

### 2. Subscription & Billing

#### `POST /billing/checkout`
Create a payment checkout session to upgrade your plan.

**Request Body:**
```json
{
  "planId": "pro_monthly"
}
```

**Response (200 OK):**
```json
{
  "url": "http://localhost:5173/dashboard/billing/confirm?session_id=..."
}
```
*Redirect the user to this URL to complete payment.*

### 3. API Keys
Manage programmatic access keys.

#### `GET /keys`
List all active API keys.

#### `POST /keys`
Generate a new API key.

**Request Body:**
```json
{
  "label": "Algo Trading Bot"
}
```

**Response (200 OK):**
```json
{
  "key_id": "key_123...",
  "api_secret": "sk_live_...",
  "full_key_display": "live_..."
}
```
**Warning:** The `api_secret` is only shown once. Save it immediately.

---

## Rate Limits
- **Trial Plan**: 100 requests/minute.
- **Pro Plan**: 1000 requests/minute.
- **Enterprise**: Custom limits.

Rate limit headers are returned in every response:
- `X-RateLimit-Limit`
- `X-RateLimit-Remaining`
