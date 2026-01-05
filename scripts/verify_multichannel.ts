import WebSocket from 'ws';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-daily-token-key-change-me';
const PORT = process.env.PORT || 8080;

async function testSubscriptions() {
    // 1. Generate a mock token
    const token = jwt.sign({
        uid: 'user_mock_123',
        plan: 'premium'
    }, JWT_SECRET);

    console.log(`[Test] Connecting to ws://localhost:${PORT}/feed...`);
    const ws = new WebSocket(`ws://localhost:${PORT}/feed?token=${token}`);

    ws.on('open', () => {
        console.log('[Test] Connected.');

        // Test 1: Subscribe to Market Data (Should work)
        console.log('[Test] Sending Market Subscription...');
        ws.send(JSON.stringify({
            action: 'subscribe',
            exchange: 'NSE',
            symbols: ['RELIANCE'],
            type: 'market'
        }));

        // Test 2: Subscribe to Depth (Should work for premium)
        setTimeout(() => {
            console.log('[Test] Sending Depth Subscription...');
            ws.send(JSON.stringify({
                action: 'subscribe',
                exchange: 'NSE',
                symbols: ['RELIANCE'],
                type: 'depth'
            }));
        }, 1000);

        // Test 3: Subscribe to Greeks (Should work for premium)
        setTimeout(() => {
            console.log('[Test] Sending Greeks Subscription...');
            ws.send(JSON.stringify({
                action: 'subscribe',
                exchange: 'NSEFO',
                symbols: ['NIFTY'],
                type: 'greeks'
            }));
        }, 2000);

        // Test 4: Blocked Channel (e.g., 'ochain' if not in list)
        setTimeout(() => {
            console.log('[Test] Sending OChain Subscription (Expecting Block)...');
            ws.send(JSON.stringify({
                action: 'subscribe',
                exchange: 'NSE',
                symbols: ['RELIANCE'],
                type: 'ochain'
            }));
        }, 3000);
    });

    ws.on('message', (data) => {
        const msg = JSON.parse(data.toString());
        if (msg.error) {
            console.error(`[Test RX Error] ${msg.error}: ${msg.message}`);
        } else if (msg.status === 'ok') {
            console.log(`[Test RX Success] Subscribed to ${msg.subscribed.join(', ')} [Type: ${msg.type}]`);
        } else if (msg.Type === 'MarketData') {
            console.log(`[Test Tick] ${msg.Data.Symbol} LTP: ${msg.Data.LTP}`);
        }
    });

    ws.on('error', (err) => {
        console.error('[Test Error]', err.message);
    });

    // Close after 5 seconds
    setTimeout(() => {
        console.log('[Test] Done.');
        ws.close();
        process.exit(0);
    }, 6000);
}

testSubscriptions().catch(console.error);
