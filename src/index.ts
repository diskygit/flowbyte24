import dotenv from 'dotenv';
dotenv.config();

console.log('\n[FlowByte24] >>> BOOT_SIGNATURE_VERIFIED <<<\n');
import http from 'http';
import { app } from './api-server/server';
import { setupWebSocketServer, broadcastMarketData } from './ws-server/handler';
import { UpstreamConnector } from './manager/connector';
import { MockConnector } from './manager/mock-connector';
import { EventEmitter } from 'events';
import { logger } from './logger';
import cron from 'node-cron';

// Data Bus (Simple Event Emitter for MVP)
import { state } from './manager/state';

export const dataBus = new EventEmitter();

const PORT = process.env.PORT || 8080;

// 1. Setup HTTP Server (API + WS)
const server = http.createServer(app);

// 2. Setup WebSocket Server attached to HTTP
const wss = setupWebSocketServer(server);
state.wss = wss;

wss.on('listening', () => logger.info('[WS] Server listening on /feed'));
wss.on('error', (err) => logger.error(`[WS] Server Error: ${err}`));

// Raw Upgrade Debugger
server.on('upgrade', (req) => {
    logger.info(`[HTTP Upgrade] Path: ${req.url} - Headers: ${req.headers['sec-websocket-protocol'] || 'none'}`);
});

// 3. Setup Upstream Manager (Failover)
// SWITCH TO MOCK FOR DEV since upstream is unreachable or limited
const USE_MOCK = false;

const PRIMARY_URL = process.env.MANAGER_FEED_URL || 'ws://115.242.15.134:19101';
const BACKUP_URL = process.env.MANAGER_BACKUP_URL || 'ws://115.242.15.134:19101';
const LOGIN_ID = process.env.UPSTREAM_USER || 'test';
const PASSWORD = process.env.UPSTREAM_PASS || 'test';

// Use MockConnector if enabled, otherwise real UpstreamConnector
const primary = USE_MOCK ? new MockConnector('mock://local', 'mock', 'mock') : new UpstreamConnector(PRIMARY_URL, LOGIN_ID, PASSWORD);
const backup = new UpstreamConnector(BACKUP_URL, LOGIN_ID, PASSWORD);

const seenSymbols = new Set<string>();

// --- Link Client Subscriptions to Upstream ---
// --- Link Client Subscriptions to Upstream ---
wss.on('clientSubscribe', (data: { exchange: string, symbol: string, type?: string }) => {
    const rawExch = data.exchange || 'NSE';
    const rawSym = (data.symbol || '').trim().toUpperCase();
    const feedMode = data.type || 'market';
    console.log(`[WS] Client Request: ${rawExch}:${rawSym} (${feedMode})`);

    let normalSymbol = data.symbol;
    let tkn = '0';

    // 1. Direct Token Support (if input is numeric)
    if (/^\d+$/.test(rawSym)) {
        tkn = rawSym;
        normalSymbol = rawSym;
    }
    const isIndex = ['NIFTY', 'BANKNIFTY', 'FINNIFTY', 'MIDCPNIFTY', 'SENSEX', 'INDIAVIX'].includes(rawSym);

    // Map to Upstream Exchange Names
    let exchange = rawExch;
    if (isIndex) {
        exchange = 'NSEFO';
    } else if (rawExch === 'NSE') {
        exchange = 'NSECM';
    } else if (rawExch === 'BSE') {
        exchange = 'BSECM';
    } else if (rawExch === 'MCX') {
        exchange = 'MCXFO';
    }

    // Exchange-Aware Token Mapping
    const tokenMap: Record<string, Record<string, string>> = {
        'NSECM': {
            'RELIANCE': '2885',
            'TCS': '11536',
            'SBIN': '3045',
            'INFY': '1594',
            'HDFCBANK': '1333'
        },
        'BSECM': {
            'RELIANCE': '500325',
            'TCS': '532540',
            'SBIN': '500112',
            'INFY': '500209',
            'HDFCBANK': '500180'
        },
        'NSEFO': {
            'NIFTY50': '26000',
            'NIFTY': '26000',
            'BANKNIFTY': '26001',
            'FINNIFTY': '26037',
            'MIDCPNIFTY': '26074',
            'SENSEX': '1',
            'INDIAVIX': '26017'
        },
        'MCXFO': {
            'CRUDEOIL': '1',
            'GOLD': '2',
            'SILVER': '3'
        }
    };

    const targetMap = tokenMap[exchange] || {};
    if (targetMap[rawSym]) {
        tkn = targetMap[rawSym];
        if (exchange === 'NSEFO') {
            normalSymbol = rawSym === 'NIFTY' ? 'NIFTY50' : rawSym;
        }
    } else if (tkn === '0') {
        logger.warn(`[FlowByte24] Token not found for ${exchange}:${rawSym}`);
    }

    console.log(`[WS] Resolve: ${exchange}:${normalSymbol} (Tkn: ${tkn}) Mode: ${feedMode}`);

    // Map internal 'market', 'depth', 'greeks' to Upstream FeedType
    let internalFeedType = 1; // MarketData (LTP/Quotes)
    if (feedMode === 'depth') internalFeedType = 2;
    if (feedMode === 'greeks') internalFeedType = 4;
    if (feedMode === 'ochain') internalFeedType = 5; // Assuming 5 for Option Chain based on patterns

    const subItem = { Xchg: exchange, Symbol: normalSymbol, Tkn: tkn };
    if (tkn !== '0') {
        logger.info(`[FlowByte24] Subscribing: ${exchange}:${normalSymbol} (${tkn}) [Type: ${internalFeedType}]`);
        if (state.activeSource === 'primary') {
            (primary as any).subscribe([subItem], internalFeedType);
        } else {
            (backup as any).subscribe([subItem], internalFeedType);
        }
    }

    // Both connectors should register the token mapping with exchange prefix
    // Store multiple key variations for flexible lookup
    const tokenKey = `${exchange}:${tkn}`;
    (primary as any).tokenMap?.set(tokenKey, normalSymbol);
    (backup as any).tokenMap?.set(tokenKey, normalSymbol);
    // Also store just the token for fallback
    (primary as any).tokenMap?.set(tkn, normalSymbol);
    (backup as any).tokenMap?.set(tkn, normalSymbol);
});

// --- Failover Logic ---

function bindEvents(connector: any, sourceName: 'primary' | 'backup') {
    connector.on('marketData', (packet: any) => {
        if (!packet || !packet.Data || !packet.Data.Symbol) return;

        // Centralized Exchange Normalization
        let xchg = packet.Data.Xchg;
        if (xchg === 'NSECM' || xchg === 'NSEFO' || xchg === 'NSE') xchg = 'NSE';
        else if (xchg === 'BSECM' || xchg === 'BSEFO' || xchg === 'BSE') xchg = 'BSE';
        else if (xchg === 'MCXFO' || xchg === 'MCX') xchg = 'MCX';

        // CRITICAL: Indices are always broadcast as NSE even if they are BSE indices
        const indices = ['SENSEX', 'NIFTY', 'BANKNIFTY', 'FINNIFTY', 'MIDCPNIFTY', 'INDIAVIX'];
        if (indices.includes(packet.Data.Symbol)) {
            xchg = 'NSE';
        }

        packet.Data.Xchg = xchg;

        const symbolKey = `${packet.Data.Xchg}:${packet.Data.Symbol}`;
        if (!seenSymbols.has(symbolKey)) {
            console.log(`[Discovery] New Symbol: ${symbolKey}`);
            seenSymbols.add(symbolKey);
        }

        if (state.activeSource === sourceName) {
            // Diagnostic Log: Every broadcasted tick
            console.log(`[FlowByte24] Broadcast: ${packet.Data.Xchg}:${packet.Data.Symbol} @ ${packet.Data.LTP}`);

            broadcastMarketData(wss, packet);
            state.totalTicksBroadcasted++;
        }
    });

    connector.on('depth', (packet: any) => {
        if (state.activeSource === sourceName) {
            broadcastMarketData(wss, packet);
        }
    });

    // We can also listen for 'close' or 'error' to switch sources
}

bindEvents(primary, 'primary');
bindEvents(backup, 'backup');

// Monitor Health (Failover Logic)
// Scenario: "Cold Standby" (Recommended when using same credentials)
// Primary starts. If it dies, Backup starts.

primary.on('open', () => {
    logger.info('[Failover] Primary Connected. Using Primary.');
    state.activeSource = 'primary';
    state.primaryConnected = true;
});

primary.on('close', () => {
    logger.warn('[Failover] Primary Disconnected! Connecting Backup...');
    state.activeSource = 'backup';
    state.primaryConnected = false;
    backup.connect();
});

backup.on('open', () => {
    state.backupConnected = true;
});

backup.on('close', () => {
    state.backupConnected = false;
});

import { flushMetrics, generateMonthlyReports } from './lib/db';

server.listen(PORT, () => {
    logger.info(`[FlowByte24] Server listening on port ${PORT}`);
    logger.info(`[FlowByte24] API: http://localhost:${PORT}`);
    logger.info(`[FlowByte24] WS : ws://localhost:${PORT}/feed`);
    logger.info(`[FlowByte24] Mode: Failover (Cold Standby)`);

    // 1. Initial Connection
    primary.connect();

    // 2. Schedule Monthly Reports (Runs at 00:01 on the 1st of every month)
    cron.schedule('1 0 1 * *', async () => {
        await generateMonthlyReports();
    });

    // 3. Metrics Background Flush
    const secretHash = require('crypto').createHash('sha256').update(process.env.JWT_SECRET || 'super-secret-daily-token-key-change-me').digest('hex').substring(0, 8);
    logger.info(`[FlowByte24] Auth Initialized (Secret Hash: ${secretHash})`);

    setInterval(async () => {
        if (state.userMetrics.size === 0) return;

        logger.info(`[Metrics] Flushing stats for ${state.userMetrics.size} users...`);
        const entries = Array.from(state.userMetrics.entries());

        for (const [userId, metrics] of entries) {
            // Snapshot and Reset
            const { messages, bytes, errors } = metrics;
            metrics.messages = 0;
            metrics.bytes = 0;
            metrics.errors = 0;

            if (messages > 0 || bytes > 0 || errors > 0) {
                await flushMetrics(userId, messages, bytes, errors);
            }
        }
    }, 60000);
});

server.on('error', (err: any) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`\n[CRITICAL FATAL ERROR] Port ${PORT} is already in use by another process.`);
        console.error(`Try running: netstat -ano | findstr :${PORT} and killing the process.\n`);
    } else {
        console.error(`\n[CRITICAL FATAL ERROR] Server failed to start:`, err);
    }
    process.exit(1);
});


// --- Cleanup ---
server.on('close', () => {
    primary.emit('close');
    backup.emit('close');
});

process.on('uncaughtException', (err) => {
    console.error(`\n[CRITICAL FATAL ERROR] Uncaught Exception:`);
    console.error(err);
    if (logger) logger.error(`[Fatal] Uncaught Exception: ${err.message}`);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error(`\n[CRITICAL FATAL ERROR] Unhandled Rejection at:`);
    console.error(promise);
    console.error(`Reason:`, reason);
    if (logger) logger.error(`[Fatal] Unhandled Rejection: ${reason}`);
    process.exit(1);
});

