
import WebSocket from 'ws';

const ws = new WebSocket('ws://localhost:8080/feed?token=test-dummy');

ws.on('open', () => {
    console.log('SUCCESS: WebSocket Connected!');
    process.exit(0);
});

ws.on('error', (err) => {
    console.error('FAILURE: WebSocket Error:', err.message);
    process.exit(1);
});

ws.on('close', (code, reason) => {
    console.log('CLOSED:', code, reason.toString());
    process.exit(1);
});

setTimeout(() => {
    console.log('TIMEOUT: Connection took too long');
    process.exit(1);
}, 5000);
