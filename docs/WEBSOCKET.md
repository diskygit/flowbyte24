# FlowByte24 WebSocket API Documentation

**Version:** 1.0.0  
**Endpoint:** `ws://localhost:8080/feed` (Development)

## Overview
The FlowByte24 WebSocket API provides real-time market data for NSE, BSE, and MCX. It uses a bidirectional JSON-based protocol.

## Connection

To establish a connection, you must provide a valid Authentication Token (JWT) or API Key.

### Handshake URL
```
ws://localhost:8080/feed?token=YOUR_ACCESS_TOKEN
```

| Parameter | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `token` | String | Yes | Your API Key or JWT obtained from the Auth API. |

### Connection States
| Code | Reason | Description |
| :--- | :--- | :--- |
| `1000` | Normal Closure | Connection closed normally. |
| `4001` | Unauthorized | Missing Authentication Token. |
| `4002` | Subscription Error | Trial Expired or Plan Limit Reached. |
| `4003` | Invalid Token | The provided token is invalid or expired. |

---

## Client Messages (Requests)

### 1. Subscribe
Subscribe to real-time updates for specific instruments.

**Payload:**
```json
{
  "action": "subscribe",
  "exchange": "NSE",
  "symbols": ["RELIANCE", "TCS", "NIFTY50"]
}
```

| Field | Type | Description |
| :--- | :--- | :--- |
| `action` | String | Must be `"subscribe"`. |
| `exchange` | String | `NSE`, `BSE`, or `MCX`. |
| `symbols` | Array<String> | List of trading symbols (e.g., `RELIANCE`, `NIFTY`). |

### 2. Unsubscribe
Stop receiving updates for specific instruments.

**Payload:**
```json
{
  "action": "unsubscribe",
  "exchange": "NSE",
  "symbols": ["TCS"]
}
```

---

## Server Messages (Responses)

### 1. Market Data (Tick)
Real-time price update. Sent whenever a trade occurs or quotes change.

**Payload:**
```json
{
  "Type": "MarketData",
  "Data": {
    "Xchg": "NSE",
    "Symbol": "RELIANCE",
    "Token": "2885",
    "LTP": 2545.50,
    "NetChange": 15.20,
    "PercentChange": 0.60,
    "Vol": 154200,
    "LTT": "14:30:05"
  }
}
```

| Field | Type | Description |
| :--- | :--- | :--- |
| `Xchg` | String | Exchange Name. |
| `Symbol` | String | Trading Symbol. |
| `LTP` | Number | Last Traded Price. |
| `NetChange` | Number | Absolute change from previous close. |
| `Vol` | Number | Total Traded Volume. |

### 2. Error Message
Sent when a request fails.

**Payload:**
```json
{
  "status": "error",
  "message": "Invalid Symbol: UNKNOWN_CO"
}
```

---

## Best Practices
1. **Heartbeats**: The server handles ping/pong frames. Ensure your client responds to Pings.
2. **Reconnection**: Implement exponential backoff (e.g., retry after 1s, 2s, 4s...) if the connection drops.
3. **Symbol Format**: Symbols are case-insensitive but uppercase is recommended. `NIFTY` is automatically mapped to `NIFTY50`.
