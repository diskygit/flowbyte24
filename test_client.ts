import WebSocket from 'ws';
import dotenv from 'dotenv';

dotenv.config();

const API_URL = 'http://localhost:8080';
const WS_URL = 'ws://localhost:8080/feed';

async function main() {
    try {
        // 1. Authenticate with Managed API to get Session Token
        console.log('1. Logging in...');

        // Priority: CLI Arguments > Environment Variables
        const apiKey = process.argv[2] || process.env.TEST_API_KEY;
        const apiSecret = process.argv[3] || process.env.TEST_API_SECRET;

        if (!apiKey || !apiSecret) {
            console.error('   Error: Missing credentials!');
            console.log('   Usage: npx ts-node test_client.ts <KEY_ID> <SECRET>');
            console.log('   Example: npx ts-node test_client.ts 77b3337d... 98ba3f93...');
            process.exit(1);
        }

        console.log(`   Using Key ID: ${apiKey}`);

        // Using native fetch (Node 18+)
        const authRes = await fetch(`${API_URL}/api/auth/token`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                api_key: apiKey,
                api_secret: apiSecret
            })
        });


        if (!authRes.ok) {
            const errorData = await authRes.json();
            throw new Error(`Login failed: ${authRes.statusText} - ${errorData.error}`);
        }

        const data: any = await authRes.json();
        const token = data.token;
        console.log('   Success! Token received:', token.substring(0, 20) + '...');

        // 2. Connect to WebSocket
        console.log('2. Connecting to WebSocket...');
        const ws = new WebSocket(`${WS_URL}?token=${token}`);

        ws.on('open', () => {
            console.log('   [WS] Connected.');

            // 3. Subscribe
            console.log('3. Subscribing to NIFTY...');
            const relianceSub = {
                action: 'subscribe',
                exchange: 'NSE', // Internal will map to NSECM
                symbols: ['RELIANCE']
            };
            ws.send(JSON.stringify(relianceSub));
        });

        ws.on('message', (data) => {
            const msg = JSON.parse(data.toString());
            // console.log('   [WS Msg]:', msg);

            if (msg.Type === 'MarketData') {
                const d = msg.Data;
                console.log(`   [TICK] ${d.Symbol} | LTP: ${d.LTP} | O:${d.O} H:${d.H} L:${d.L} C:${d.C}`);
            } else {
                console.log('   [WS Msg]:', msg);
            }
        });

        ws.on('error', (err) => console.error('   [WS Error]:', err.message));
        ws.on('close', () => console.log('   [WS] Disconnected.'));

        // Keep connection alive to receive ticks
        console.log('   Listening for 60 seconds (Ctrl+C to stop)...');
        setTimeout(() => {
            console.log('   [Timeout] Closing test client.');
            ws.close();
            process.exit(0);
        }, 60000);

    } catch (err: any) {
        console.error('Error:', err.message);
    }
}

main();
