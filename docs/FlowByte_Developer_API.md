# 🚀 FlowByte Developer API Guide (v1.0)

Welcome to the FlowByte Developer API! This guide provides everything you need to build high-performance trading applications, dashboards, and automated systems using our ultra-fast market data feed.

---

## 1. Quick Start (Get Connected)

The FlowByte Feed uses **WebSockets** for real-time delivery. You can connect using any standard WebSocket client (Node.js, Python, JavaScript, etc.).

### Connection Details
- **Endpoint**: `ws://localhost:8080/feed?token=YOUR_JWT_TOKEN`
- **Protocol**: JSON over WebSocket

> [!TIP]
> **Don't have a token?**
> You must first authenticate via our [Auth API](http://localhost:8080/api/auth/token) using your user credentials to receive a valid session token.

---

## 2. Subscription Model

FlowByte uses a **Plan-Based Access** model. Different tiers provide access to different exchange segments.

### Data Channels
| Channel | Type Key | Description | Access Level |
| :--- | :--- | :--- | :--- |
| **Market Data** | `market` | Real-time LTP, Volume, and daily OHLC. | All Plans |
| **Market Depth** | `depth` | Level 2 data (Top 5 Bid/Ask prices and quantities). | All Plans |

---

## 3. Subscription Payloads

To start receiving data, send a JSON `action: "subscribe"` message.

### Example: Subscribe to Multiple Symbols (LTP)
```json
{
  "action": "subscribe",
  "exchange": "NSE",
  "symbols": ["RELIANCE", "TCS", "INFY"],
  "type": "market"
}
```

### Example: Subscribe to Market Depth (Level 2)
```json
{
  "action": "subscribe",
  "exchange": "NSE",
  "symbols": ["RELIANCE"],
  "type": "depth"
}
```

### Example: Unsubscribe
```json
{
  "action": "unsubscribe",
  "exchange": "NSE",
  "symbols": ["RELIANCE"]
}
```

---

## 4. Understanding Data Packets

Once subscribed, you will receive real-time packets. The structure depends on the channel.

### 📈 Market Data Packet
```json
{
  "Type": "MarketData",
  "Data": {
    "Xchg": "NSE",
    "Symbol": "RELIANCE",
    "LTP": 2885.50,
    "LTQ": 10,
    "LTT": "14:30:05",
    "Vol": 1540200,
    "ATP": 2882.10
  }
}
```

### 📊 Market Depth Packet
```json
{
  "Type": "Depth",
  "Data": {
    "Xchg": "NSE",
    "Symbol": "RELIANCE",
    "Depths": [
      { "BP": 2885.00, "BQ": 100, "SP": 2885.50, "SQ": 50 },
      { "BP": 2884.90, "BQ": 200, "SP": 2885.60, "SQ": 30 }
    ]
  }
}
```

### 🧬 Options Greeks Packet
```json
{
  "Type": "Greek",
  "Data": {
    "Symbol": "NIFTY24JAN25000CE",
    "IV": 12.5,
    "Delta": 0.55,
    "Theta": -12.4,
    "Gamma": 0.002
  }
}
```

---

## 5. Permissions & Errors

FlowByte enforces **Plan-Based Access Control**. If you try to access a channel or exchange not included in your plan, you will receive an error.

### Error: Access Denied
```json
{
  "error": "Access Denied",
  "message": "Your plan does not include access to MCX. Allowed: NSE, BSE",
  "exchange": "MCX"
}
```

### Plan Comparison
| Feature | BASIC (₹499) | PRO (₹899) | PREMIUM (₹1499) |
| :--- | :---: | :---: | :---: |
| NSE (Equity & F&O) | ✅ | ✅ | ✅ |
| BSE (All Segments) | ❌ | ✅ | ✅ |
| MCX (F&O) | ❌ | ❌ | ✅ |
| Market Depth (5) | ✅ | ✅ | ✅ |
| WebSocket Feed | ✅ | ✅ | ✅ |

---

## 6. Best Practices

1. **Heartbeat**: Maintain your connection by ensuring you process incoming data frequently. The server will send a `ping` every 30 seconds; your client library should automatically respond with a `pong`.
2. **Reconnection**: Implement an exponential backoff strategy if the WebSocket closes unexpectedly.
3. **Symbol Names**: Always use consistent symbol names (e.g., `NIFTY` for Nifty 50 Index).

---
*Documentation Generated: 2026-01-02*
*FlowByte Project - High Performance Market Data*
