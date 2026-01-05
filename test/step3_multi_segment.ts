/**
 * Step 3: Multi-Segment Raw Test
 * 
 * Tests one instrument per segment across NSE and BSE.
 * CM: RELIANCE
 * FO: NIFTY / SENSEX
 * CD: USDINR (Guessed token)
 */

import WebSocket from 'ws';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const MEGATRADER_URL = process.env.MANAGER_FEED_URL || 'ws://115.242.15.134:19101';
const LOGIN_ID = process.env.UPSTREAM_USER || 'test';
const PASSWORD = process.env.UPSTREAM_PASS || 'test';

const logFile = './test/step3_output.log';
fs.writeFileSync(logFile, '');

const log = (msg: string) => {
    const timestamp = new Date().toLocaleTimeString();
    const line = `${timestamp} | ${msg}`;
    console.log(line);
    fs.appendFileSync(logFile, line + '\n');
};

const ws = new WebSocket(MEGATRADER_URL);
let subscribed = false;

ws.on('open', () => {
    log('[OPEN] Connected');
    const loginRequest = {
        Type: 'Login',
        Data: { LoginId: LOGIN_ID, Password: PASSWORD }
    };
    log(`[TX] ${JSON.stringify(loginRequest)}`);
    ws.send(JSON.stringify(loginRequest));

    // Heartbeat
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
        if (msg.Type === 'Login' && !subscribed) {
            log('Login Success. Sending Multi-Segment Subscriptions...');

            const subRequest = {
                Type: 'TokenRequest',
                Data: {
                    SubType: true,
                    FeedType: 1, // MarketData
                    quotes: [
                        // NSE
                        { Xchg: 'NSECM', Symbol: 'RELIANCE', Tkn: '2885' },
                        { Xchg: 'NSEFO', Symbol: 'NIFTY50', Tkn: '26000' },
                        { Xchg: 'NSECD', Symbol: 'USDINR', Tkn: '1' }, // Guessed

                        // BSE
                        { Xchg: 'BSE', Symbol: 'RELIANCE', Tkn: '500325' },
                        { Xchg: 'BSEFO', Symbol: 'SENSEX', Tkn: '1' },
                        { Xchg: 'BSECD', Symbol: 'USDINR', Tkn: '1' }  // Guessed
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

// Run for 30 seconds
setTimeout(() => {
    log('[TIMEOUT] Closing...');
    ws.close();
    process.exit(0);
}, 30000);
