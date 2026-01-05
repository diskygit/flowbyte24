/**
 * Step 1: MegaTrader Direct Login Test (v4 - With Heartbeat)
 * 
 * - Logs ALL raw responses
 * - Sends heartbeat after login to keep connection alive
 */

import WebSocket from 'ws';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const MEGATRADER_URL = process.env.MANAGER_FEED_URL || 'ws://localhost:9000';
const LOGIN_ID = process.env.UPSTREAM_USER || 'testuser';
const PASSWORD = process.env.UPSTREAM_PASS || 'testpass';

const logFile = './test/step1_output.log';

// Clear previous log
fs.writeFileSync(logFile, '');

const log = (msg: string) => {
    const timestamp = new Date().toLocaleTimeString();
    const line = `${timestamp} | ${msg}`;
    console.log(line);
    fs.appendFileSync(logFile, line + '\n');
};

log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
log('🔌 STEP 1: MegaTrader Raw Output Test (with Heartbeat)');
log(`URL: ${MEGATRADER_URL}`);
log(`Login ID: ${LOGIN_ID}`);
log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

const ws = new WebSocket(MEGATRADER_URL);
let heartbeatInterval: NodeJS.Timeout | null = null;

const sendHeartbeat = () => {
    const hb = {
        Type: 'Info',
        Data: {
            InfoType: 'HB',
            InfoMsg: 'HEARTBEAT'
        }
    };
    if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(hb));
        log(`[TX HB] Heartbeat sent`);
    }
};

ws.on('open', () => {
    log('[OPEN] Connected');

    const loginRequest = {
        Type: 'Login',
        Data: {
            LoginId: LOGIN_ID,
            Password: PASSWORD
        }
    };

    log(`[TX] ${JSON.stringify(loginRequest)}`);
    ws.send(JSON.stringify(loginRequest));

    // Start heartbeat immediately after login (every 30 seconds like connector.ts)
    heartbeatInterval = setInterval(sendHeartbeat, 30000);
    // Also send one heartbeat after 1 second to keep connection alive
    setTimeout(sendHeartbeat, 1000);
});

ws.on('message', (data) => {
    const raw = data.toString();
    log(`[RX] ${raw}`);
});

ws.on('error', (err) => {
    log(`[ERROR] ${err.message}`);
});

ws.on('close', () => {
    log('[CLOSE] Connection closed');
    if (heartbeatInterval) clearInterval(heartbeatInterval);
});

// Keep alive for 60 seconds to capture FeedStatus
setTimeout(() => {
    log('[TIMEOUT] 60 seconds reached, closing...');
    if (heartbeatInterval) clearInterval(heartbeatInterval);
    ws.close();
    process.exit(0);
}, 60000);
