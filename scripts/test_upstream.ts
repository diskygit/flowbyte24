import WebSocket from 'ws';

const url = "ws://115.242.15.134:19101";
const user = "test";
const pass = "test";

console.log(`Testing connection to ${url} with user '${user}'...`);

const ws = new WebSocket(url, {
    handshakeTimeout: 5000,
});

ws.on('open', () => {
    console.log('[SUCCESS] Connected to WebSocket server.');
    console.log('Sending Login request...');
    const loginMsg = {
        Type: 'Login',
        Data: {
            UserName: user,
            Password: pass,
            AppVer: '1.0',
            Source: 'DiagnoseScript'
        }
    };
    ws.send(JSON.stringify(loginMsg));
});

ws.on('message', (data) => {
    console.log('[RX] Received:', data.toString());
    const fs = require('fs');
    fs.writeFileSync('upstream_response.txt', data.toString());
    setTimeout(() => ws.close(), 1000);
});

ws.on('error', (err) => {
    console.error('[ERROR] WebSocket Error:', err.message);
});

ws.on('close', (code, reason) => {
    console.log(`[CLOSE] Connection closed. Code: ${code}, Reason: ${reason}`);
});
