import { WebSocketServer, WebSocket } from 'ws';
import http from 'http';
import jwt from 'jsonwebtoken';
import url from 'url';
import { logger } from '../logger';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-daily-token-key-change-me';

interface ClientSocket extends WebSocket {
    isAlive: boolean;
    user?: {
        uid: string;
        plan: string;
        permissions: {
            exchanges: string[];
            channels: string[]; // e.g., ['market', 'depth', 'greeks', 'ochain']
            rate_limit: number;
        };
    };
    subscriptions: Set<string>; // Set of "Exchange:Symbol" strings
    rateLimitState?: { sec: number; count: number; alerted: boolean };
}

import { checkSubscriptionStatus, checkAndNotify, getPlanForUser } from '../lib/db';

export function setupWebSocketServer(server: http.Server) {
    const wss = new WebSocketServer({ server, path: '/feed' });

    wss.on('connection', async (ws: ClientSocket, req) => {
        console.log(`[WS] Incoming Handshake: ${req.url}`);
        (ws as any).wss = wss; // Store reference for emitting events
        // 1. Authentication Check
        const parameters = url.parse(req.url!, true).query;
        const token = parameters.token as string;

        if (!token) {
            ws.close(4001, 'Unauthorized: Missing Token');
            return;
        }

        try {
            const decoded = jwt.verify(token, JWT_SECRET) as any;
            ws.user = decoded;
            ws.subscriptions = new Set();
            ws.isAlive = true;

            // 3. Message Handling (Attached immediately to catch early messages)
            ws.on('message', (message) => {
                console.log(`[WS] Raw RX: ${message.toString()}`);
                try {
                    const payload = JSON.parse(message.toString());
                    handleClientMessage(ws, payload);
                } catch (err) {
                    ws.send(JSON.stringify({ error: 'Invalid JSON' }));
                }
            });

            ws.on('pong', () => { ws.isAlive = true; });
            ws.on('close', () => {
                console.log(`[WS] Client Disconnected: ${ws.user?.uid}`);
            });

            // 2. Subscription Check (Async)
            const subStatus = await checkSubscriptionStatus(ws.user!.uid);
            if (!subStatus.valid) {
                logger.warn(`[WS] Connection Rejected: ${ws.user?.uid} (${subStatus.reason})`);
                ws.close(4002, `Subscription Error: ${subStatus.reason}`);
                return;
            }

            // 3. Fetch Plan & Allowed Exchanges/Channels
            const planData = await getPlanForUser(ws.user!.uid);
            const allowedExchanges = planData?.plans?.allowed_exchanges || ['NSE'];
            const allowedChannels = planData?.plans?.allowed_channels || ['market'];

            // Store in user permissions for access control
            ws.user!.permissions = {
                exchanges: allowedExchanges,
                channels: allowedChannels,
                rate_limit: planData?.plans?.rate_limit || 5
            };

            logger.info(`[WS] Client Connected: ${ws.user?.uid} (${ws.user?.plan}) - Allowed Exchs: ${allowedExchanges.join(', ')} - Allowed Channels: ${allowedChannels.join(', ')}`);

            ws.isAlive = true; // Mark as ready only after checks pass
        } catch (err) {
            logger.error(`[WS] Auth Error: ${err}`);
            ws.close(4003, 'Unauthorized: Invalid Token');
            return;
        }



        ws.on('close', (code, reason) => {
            console.log(`[WS] Client Disconnected: ${ws.user?.uid}. Code: ${code}, Reason: ${reason}`);
        });
    });

    // Heartbeat interval
    const interval = setInterval(() => {
        wss.clients.forEach((ws) => {
            const client = ws as ClientSocket;
            if (client.isAlive === false) return client.terminate();
            client.isAlive = false;
            client.ping();
        });
    }, 30000);

    wss.on('close', () => clearInterval(interval));

    return wss;
}

function handleClientMessage(ws: ClientSocket, msg: any) {
    if (msg.action === 'subscribe') console.log(`[WS] Sub Req: ${JSON.stringify(msg.symbols)}`);
    switch (msg.action) {
        case 'subscribe':
            if (msg.clear) {
                ws.subscriptions.clear();
            }
            const feedType = msg.type || 'market'; // 'market', 'depth', 'greeks', 'ochain'

            if (Array.isArray(msg.symbols)) {
                // 1. Channel Permission Check
                const allowedChannels = ws.user?.permissions?.channels || [];
                if (!allowedChannels.includes(feedType)) {
                    logger.warn(`[WS] Blocked channel: ${ws.user?.uid} tried to access ${feedType} (Allowed: ${allowedChannels.join(', ')})`);
                    ws.send(JSON.stringify({
                        error: 'Access Denied',
                        message: `Your plan does not include access to the '${feedType}' channel. Allowed: ${allowedChannels.join(', ')}`,
                        channel: feedType
                    }));
                    return;
                }

                // 2. Exchange Permission Check (with Normalization) - BEFORE the loop
                const rawExchange = msg.exchange || 'NSE';
                let permissionExchange = rawExchange.toUpperCase();
                if (permissionExchange.startsWith('NSE')) permissionExchange = 'NSE';
                if (permissionExchange.startsWith('BSE')) permissionExchange = 'BSE';
                if (permissionExchange.startsWith('MCX')) permissionExchange = 'MCX';

                const allowedExchanges = ws.user?.permissions?.exchanges || [];
                if (!allowedExchanges.includes(permissionExchange)) {
                    logger.warn(`[WS] Blocked exch: ${ws.user?.uid} tried to access ${rawExchange} (Allowed: ${allowedExchanges.join(', ')})`);
                    ws.send(JSON.stringify({
                        error: 'Access Denied',
                        message: `Your plan does not include access to ${permissionExchange}.`,
                        exchange: rawExchange
                    }));
                    return; // Block entire subscription for this exchange
                }

                const subscribedSymbols: string[] = [];

                msg.symbols.forEach((rawSym: string) => {

                    // Symbol Normalization
                    let sym = rawSym.trim().toUpperCase();
                    if (sym === 'NIFTY50') sym = 'NIFTY';
                    if (sym === 'NIFTYBANK') sym = 'BANKNIFTY';

                    const fullSym = `${rawExchange}:${sym}:${feedType}`;
                    ws.subscriptions.add(fullSym);
                    subscribedSymbols.push(sym);

                    // Notify Manager
                    (ws as any).wss.emit('clientSubscribe', {
                        exchange: rawExchange,
                        symbol: sym,
                        type: feedType
                    });
                });

                if (subscribedSymbols.length > 0) {
                    ws.send(JSON.stringify({ status: 'ok', subscribed: subscribedSymbols, type: feedType }));
                }
            }
            break;

        case 'unsubscribe':
            if (Array.isArray(msg.symbols)) {
                msg.symbols.forEach((sym: string) => {
                    const fullSym = `${msg.exchange}:${sym}`;
                    ws.subscriptions.delete(fullSym);
                });
                ws.send(JSON.stringify({ status: 'ok', unsubscribed: msg.symbols }));
            }
            break;

        default:
            ws.send(JSON.stringify({ error: 'Unknown action' }));
    }
}

// Broadcast function called by Manager
import { state } from '../manager/state';

export function broadcastMarketData(wss: WebSocketServer, packet: any) {
    if (!wss || !wss.clients) return;

    // Determine the packet channel
    let packetChannel = 'market';
    if (packet.Type === 'Depth') packetChannel = 'depth';
    else if (packet.Type === 'Greek') packetChannel = 'greeks';
    else if (packet.Type === 'OChain') packetChannel = 'ochain';

    const rawXchg = packet.Data.Xchg || 'NSE';
    const sym = packet.Data.Symbol;

    // Build multiple possible keys to match against subscriptions
    // Clients might have subscribed with 'NSE', 'NSECM', 'NSEFO', etc.
    const possibleKeys = [
        `${rawXchg}:${sym}:${packetChannel}`,
        `NSE:${sym}:${packetChannel}`,
        `NSECM:${sym}:${packetChannel}`,
        `NSEFO:${sym}:${packetChannel}`,
        `BSE:${sym}:${packetChannel}`,
        `BSECM:${sym}:${packetChannel}`,
        `MCX:${sym}:${packetChannel}`,
        `MCXFO:${sym}:${packetChannel}`
    ];

    // Safety check for empty clients
    if (wss.clients.size === 0) return;

    const message = JSON.stringify(packet);
    const messageSize = Buffer.byteLength(message, 'utf8');

    wss.clients.forEach((client) => {
        const ws = client as ClientSocket;

        // Skip clients that aren't fully initialized or already closed
        if (ws.readyState !== WebSocket.OPEN) return;
        if (!ws.user || !ws.subscriptions) return;

        // Check if ANY of the possible keys match the client's subscriptions
        const hasMatch = possibleKeys.some(key => ws.subscriptions.has(key));
        if (hasMatch) {
            const userId = ws.user.uid;

            // Ensure user metrics entry exists
            if (!state.userMetrics.has(userId)) {
                state.userMetrics.set(userId, { messages: 0, bytes: 0, errors: 0 });
            }
            const metrics = state.userMetrics.get(userId)!;

            try {
                // Rate Limit Check
                const limitPerSec = ws.user.permissions.rate_limit || 5;
                const now = Math.floor(Date.now() / 1000);

                // Track per-user per-second count
                if (!ws.rateLimitState || ws.rateLimitState.sec !== now) {
                    ws.rateLimitState = { sec: now, count: 0, alerted: false };
                }

                if (ws.rateLimitState.count >= limitPerSec) {
                    if (!ws.rateLimitState.alerted) {
                        ws.rateLimitState.alerted = true;
                        checkAndNotify(userId, 'email_rate_limit', `Rate Limit Warning: Your plan allows ${limitPerSec} messages/sec. You are currently exceeding this limit.`);
                    }
                    return; // Skip sending to this user for this second
                }

                ws.send(message);
                ws.rateLimitState.count++;

                metrics.messages++;
                metrics.bytes += messageSize;
            } catch (err) {
                metrics.errors++;
                console.error(`[WS] Send Error to ${userId}:`, err);
            }
        }
    });
}
