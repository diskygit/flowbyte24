import WebSocket from 'ws';
import dotenv from 'dotenv';

dotenv.config();

const API_URL = 'http://localhost:8080';
const WS_URL = 'ws://localhost:8080/feed';

async function main() {
    try {
        console.log('--- BSE DIAGNOSTIC START ---');
        const apiKey = "fb_live_test";
        const apiSecret = "any";

        console.log('1. Fetching JWT Token...');
        const authRes = await fetch(`${API_URL}/api/auth/token`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ api_key: apiKey, api_secret: apiSecret })
        });

        if (!authRes.ok) {
            const err = await authRes.text();
            throw new Error(`Auth Failed: ${err}`);
        }

        const { token } = await authRes.json();
        console.log('   Token secured.');

        console.log('2. Connecting to WebSocket...');
        const ws = new WebSocket(`${WS_URL}?token=${token}`);

        ws.on('open', () => {
            console.log('   [WS] Connected.');
            console.log('3. Subscribing to BSE RELIANCE (Token: 500325)...');
            const subReq = {
                action: 'subscribe',
                exchange: 'BSE',
                symbols: ['RELIANCE']
            };
            ws.send(JSON.stringify(subReq));
        });

        ws.on('message', (data) => {
            const msg = JSON.parse(data.toString());
            if (msg.Type === 'MarketData') {
                const d = msg.Data;
                console.log(`   [GOT DATA] ${d.Xchg}:${d.Symbol} | LTP: ${d.LTP} | Tkn: ${d.Tkn}`);
            } else if (msg.error) {
                console.error('   [REJECTED]', msg.message);
            } else {
                console.log('   [MSG]', JSON.stringify(msg));
            }
        });

        ws.on('error', (err) => console.error('   [WS Error]:', err.message));
        ws.on('close', () => {
            console.log('--- DIAGNOSTIC CLOSED ---');
            process.exit(0);
        });

        // Test for 20 seconds
        setTimeout(() => {
            console.log('   Result: No data received for 20s. Potential Upstream Restriction.');
            ws.close();
        }, 20000);

    } catch (err: any) {
        console.error('Error:', err.message);
        process.exit(1);
    }
}
main();
