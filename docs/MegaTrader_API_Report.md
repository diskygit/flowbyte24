# 📑 MT Data Feed API (MegaTrader) - Single Source of Truth Report

## Overview
This report establishes the "single source of truth" for the MegaTrader Manager's capabilities, based on a comprehensive analysis of the **MT Data Feed API_V1.pdf (Version 1.1)**.

---

## 1. Available Exchanges
The system supports all major Indian exchanges. Based on the protocols and examples, the available exchange identifiers are:

| Exchange Cluster | Segment Identifiers |
| :--- | :--- |
| **NSE** | `NSECM` (Cash), `NSEFO` (F&O), `NSECD` (Currency) |
| **BSE** | `BSECM` (Cash), `BSEFO` (F&O), `BSECD` (Currency) |
| **MCX** | `MCXFO` (Commodities) |
| **NCDEX** | `NCDEX` (Agri-Commodities) |

---

## 2. Allowed Segments
The documentation explicitly allows for a wide range of trading segments:

*   **Equity/Cash**: Standard stock trading across NSE and BSE.
*   **Futures & Options (F&O)**: Full derivative trading on stocks and indices.
*   **Currency Derivatives**: Forex pairs (USDINR, GBPINR, etc.).
*   **Commodities**: Metals, Energy, and Agri-products (MCX & NCDEX).
*   **Indices**: Specifically supported via dedicated `IndexData` and `OptionChain` requests.

---

## 3. Channels (Message Types)
The API uses a decoupled channel architecture, allowing for efficient subscription to specific data types:

| Channel Type | Description |
| :--- | :--- |
| **MarketData** | Real-time LTP, Volume, OHLC, and full Quote data. |
| **IndexData** | Specific feed for major benchmarks (e.g., **NIFTY50**, **SENSEX**). |
| **Depth** | Level 2 Market Depth (up to 5 levels of Bid/Ask). |
| **Greek** | Advanced options metrics: **IV, Delta, Gamma, Theta, Vega, Rho**. |
| **OChain** | Full real-time **Option Chain** retrieval for specified symbol/expiry. |
| **CandleBar** | Historical/Live OHLC/V data for charting (1-min intervals). |
| **FeedStatus** | Real-time connectivity status for specific exchange feeds. |
| **Info** | General informational messages and Heartbeats (`HB`). |

---

## 4. WebSocket Functional Report
The MegaTrader Manager WebSocket provides the following core capabilities:

### Session & Continuity
*   **Secure Authentication**: Standard Login/Logout flow using pre-provided credentials.
*   **Heartbeat Mechanism**: Maintain connection stability using a 60-second `HB` packet sent via the `Info` channel.

### Subscription Control
*   **Granular Toggle**: Use `TokenRequest` with `SubType: true/false` to subscribe or unsubscribe from specific instruments.
*   **Token-Based Identity**: All instruments are identified by a unique `Tkn` (Token Number).

### Advanced Data Features
*   **Live Snapshots**: Ability to request one-time detailed data using `SnapQuote` (Type 3) or `Greeks` (Type 4).
*   **Options Intelligence**: Programmatic access to real-time Greeks and multi-strike Option Chains without local calculation overhead.
*   **Charting Engine Support**: The `CandleBar` channel provides structured data ready for integration with charting libraries like TradingView.

### Infrastructure
*   **Internal Routing**:
    *   **Live Environment**: `wss://feedapi.com`
    *   **UAT (Testing)**: `ws://115.242.15.134:19101`

---

> [!IMPORTANT]
> **RELIANCE Mapping Validation**
> The vendor documentation explicitly uses `NSECM:2885` as the primary example for Reliance. This confirms our project's internal mapping is perfectly aligned with the service provider's standard.

---
**Report Generated:** 2026-01-02
**Source Document:** MT Data Feed API_V1.pdf (v1.1)
