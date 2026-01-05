import WebSocket from 'ws';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-daily-token-key-change-me';
const PORT = process.env.PORT || 8080;

async function verifyAllSegments() {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🚀 FLOWBYTE CROSS-SEGMENT VERIFICATION');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    // 1. Generate Premium Token (Full Access)
    const token = jwt.sign({
        uid: 'user_master_tester',
        plan: 'premium'
    }, JWT_SECRET);

    const wsUrl = `ws://localhost:${PORT}/feed?token=${token}`;
    console.log(`[WS] Connecting to ${wsUrl}...`);
    const ws = new WebSocket(wsUrl);

    ws.on('open', () => {
        console.log('[WS] Connected successfully.');

        // Test Matrix
        const subscriptions = [
            { exchange: 'NSE', symbols: ['RELIANCE', 'SBIN'], label: 'NSE Cash' },
            { exchange: 'NSEFO', symbols: ['NIFTY', 'BANKNIFTY'], label: 'NSE F&O / Indices' },
            { exchange: 'BSE', symbols: ['HDFCBANK', 'INFY'], label: 'BSE Cash' },
            { exchange: 'MCX', symbols: ['CRUDEOIL', 'GOLD'], label: 'MCX Commodities' }
        ];

        subscriptions.forEach((sub, index) => {
            setTimeout(() => {
                console.log(`\n[Test] Subscribing to ${sub.label} (${sub.exchange}): ${sub.symbols.join(', ')}`);
                ws.send(JSON.stringify({
                    action: 'subscribe',
                    exchange: sub.exchange,
                    symbols: sub.symbols,
                    type: 'market'
                }));
            }, index * 1500);
        });
    });

    ws.on('message', (data) => {
        const raw = data.toString();
        try {
            const msg = JSON.parse(raw);

            if (msg.status === 'ok') {
                console.log(`✅ [ACK] Subscribed to ${msg.subscribed.join(', ')} on ${msg.type || 'market'}`);
            } else if (msg.error) {
                console.error(`❌ [ERR] ${msg.error}: ${msg.message}`);
            } else if (msg.Type === 'MarketData') {
                const d = msg.Data;
                console.log(`📈 [TICK] ${d.Xchg}:${d.Symbol} ➔ LTP: ₹${d.LTP.toFixed(2)} | Vol: ${d.Vol || 0}`);
            }
        } catch (e) {
            console.log(`[RAW] ${raw}`);
        }
    });

    ws.on('error', (err) => {
        console.error('❌ [WS Error]', err.message);
    });

    ws.on('close', (code, reason) => {
        console.log(`\n[WS] Connection closed (Code: ${code}, Reason: ${reason})`);
    });

    // Run for 20 seconds to see data
    setTimeout(() => {
        console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('✅ VERIFICATION COMPLETE');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        ws.close();
        process.exit(0);
    }, 20000);
}

verifyAllSegments().catch(console.error);
