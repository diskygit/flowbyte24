import WebSocket from 'ws';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-daily-token-key-change-me';
const PORT = process.env.PORT || 8080;

// Track received data per segment
const tickCounts: Record<string, number> = {
    'NSE Cash': 0,
    'NSEFO/Index': 0,
    'BSE Cash': 0,
    'MCX': 0,
    'Other': 0
};

async function verifyAllSegments() {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🚀 FLOWBYTE DEEP VERIFICATION (60 seconds)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    const token = jwt.sign({
        uid: 'user_master_tester',
        plan: 'premium'
    }, JWT_SECRET);

    const wsUrl = `ws://localhost:${PORT}/feed?token=${token}`;
    console.log(`[WS] Connecting...`);
    const ws = new WebSocket(wsUrl);

    ws.on('open', () => {
        console.log('[WS] Connected.\n');

        // Subscribe to ALL segments at once
        const subscriptions = [
            { exchange: 'NSE', symbols: ['RELIANCE', 'SBIN', 'TCS', 'INFY'], label: 'NSE Cash' },
            { exchange: 'NSEFO', symbols: ['NIFTY', 'BANKNIFTY', 'SENSEX', 'INDIAVIX'], label: 'NSE Indices' },
            { exchange: 'BSE', symbols: ['RELIANCE', 'TCS', 'HDFCBANK'], label: 'BSE Cash' },
            { exchange: 'MCX', symbols: ['CRUDEOIL', 'GOLD', 'SILVER'], label: 'MCX Commodities' }
        ];

        subscriptions.forEach((sub, index) => {
            setTimeout(() => {
                console.log(`[SUB] ${sub.label} (${sub.exchange}): ${sub.symbols.join(', ')}`);
                ws.send(JSON.stringify({
                    action: 'subscribe',
                    exchange: sub.exchange,
                    symbols: sub.symbols,
                    type: 'market'
                }));
            }, index * 500);
        });
    });

    ws.on('message', (data) => {
        const raw = data.toString();
        try {
            const msg = JSON.parse(raw);

            if (msg.status === 'ok') {
                console.log(`✅ [ACK] ${msg.subscribed.join(', ')}`);
            } else if (msg.error) {
                console.error(`❌ [ERR] ${msg.error}: ${msg.message}`);
            } else if (msg.Type === 'MarketData' || msg.Type === 'IndexData') {
                const d = msg.Data;
                const xchg = d.Xchg || 'UNKNOWN';
                const sym = d.Symbol || d.Name || 'UNKNOWN';
                const ltp = d.LTP || d.Price || 0;

                // Categorize the tick
                if (xchg === 'NSE' && !['NIFTY', 'BANKNIFTY', 'SENSEX', 'INDIAVIX'].includes(sym)) {
                    tickCounts['NSE Cash']++;
                } else if (xchg === 'NSE' || xchg === 'NSEFO') {
                    tickCounts['NSEFO/Index']++;
                } else if (xchg === 'BSE' || xchg === 'BSECM') {
                    tickCounts['BSE Cash']++;
                } else if (xchg === 'MCX' || xchg === 'MCXFO') {
                    tickCounts['MCX']++;
                } else {
                    tickCounts['Other']++;
                }

                console.log(`📈 ${xchg}:${sym} ➔ ₹${ltp.toFixed(2)}`);
            }
        } catch (e) {
            // Ignore parse errors for non-JSON
        }
    });

    ws.on('error', (err) => {
        console.error('❌ [WS Error]', err.message);
    });

    ws.on('close', () => {
        console.log(`\n[WS] Connection closed.`);
    });

    // Run for 60 seconds
    setTimeout(() => {
        console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('📊 SUMMARY OF RECEIVED TICKS:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        Object.entries(tickCounts).forEach(([segment, count]) => {
            const status = count > 0 ? '✅' : '❌';
            console.log(`${status} ${segment}: ${count} ticks`);
        });
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        if (tickCounts['BSE Cash'] === 0 && tickCounts['MCX'] === 0) {
            console.log('\n⚠️ BSE and MCX showed 0 ticks. This may mean:');
            console.log('   1. The upstream (MegaTrader) has restricted/limited access to these segments.');
            console.log('   2. The market is closed for these exchanges.');
            console.log('   3. Token IDs for these instruments need to be verified with the upstream.');
        }

        ws.close();
        process.exit(0);
    }, 60000);
}

verifyAllSegments().catch(console.error);
