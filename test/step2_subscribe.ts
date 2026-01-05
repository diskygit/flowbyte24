/**
 * Step 2: MegaTrader Subscription Test
 * 
 * - Logins to MegaTrader
 * - Subscribes to RELIANCE on BSE directly
 * - Logs raw responses to check for ticks
 */

import WebSocket from 'ws';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const MEGATRADER_URL = process.env.MANAGER_FEED_URL || 'ws://localhost:9000';
const LOGIN_ID = process.env.UPSTREAM_USER || 'testuser';
const PASSWORD = process.env.UPSTREAM_PASS || 'testpass';

const logFile = './test/step2_output.log';
fs.writeFileSync(logFile, '');

const log = (msg: string) => {
    const timestamp = new Date().toLocaleTimeString();
    const line = `${timestamp} | ${msg}`;
    console.log(line);
    fs.appendFileSync(logFile, line + '\n');
};

const ws = new WebSocket(MEGATRADER_URL);
let heartbeatInterval: NodeJS.Timeout | null = null;
let subscribed = false;

ws.on('open', () => {
    log('[OPEN] Connected');

    // 1. Send Login
    const loginRequest = {
        Type: 'Login',
        Data: { LoginId: LOGIN_ID, Password: PASSWORD }
    };
    log(`[TX] ${JSON.stringify(loginRequest)}`);
    ws.send(JSON.stringify(loginRequest));

    // Start heartbeats
    setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ Type: 'Info', Data: { InfoType: 'HB', InfoMsg: 'HB' } }));
        }
    }, 30000);
});

ws.on('message', (data) => {
    const raw = data.toString();
    log(`[RX] ${raw}`);

    try {
        const msg = JSON.parse(raw);

        // 2. Wait for Login acknowledgment before subscribing
        if (msg.Type === 'Login' && !subscribed) {
            log('Login Success. Sending Subscription for BSE:RELIANCE (500325)...');

            const subRequest = {
                Type: 'TokenRequest',
                Data: {
                    SubType: true,
                    FeedType: 1, // MarketData
                    quotes: [
                        { Xchg: 'BSE', Symbol: 'RELIANCE', Tkn: '500325' }
                    ]
                }
            };

            log(`[TX SUB] ${JSON.stringify(subRequest)}`);
            ws.send(JSON.stringify(subRequest));
            subscribed = true;
        }
    } catch (e) { }
});

ws.on('error', (err) => log(`[ERROR] ${err.message}`));
ws.on('close', () => log('[CLOSE] Connection closed'));

// Keep alive for 60 seconds
setTimeout(() => {
    log('[TIMEOUT] Closing...');
    ws.close();
    process.exit(0);
}, 60000);
