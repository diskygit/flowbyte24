
export type WSConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';
export type WSMessage = { Type: string; Data: any;[key: string]: any };

class WebSocketService {
    private ws: WebSocket | null = null;
    private url: string | null = null;
    private reconnectInterval: number = 2000;
    private maxReconnectInterval: number = 30000;
    private reconnectAttempts: number = 0;
    private shouldReconnect: boolean = true;
    private subscriptions: Set<string> = new Set();
    private listeners: Record<string, Function[]> = {};

    public status: WSConnectionStatus = 'disconnected';

    constructor() { }

    // Event Emitter Implementation
    public on(event: string, callback: Function) {
        if (!this.listeners[event]) {
            this.listeners[event] = [];
        }
        this.listeners[event].push(callback);
    }

    public off(event: string, callback: Function) {
        if (!this.listeners[event]) return;
        this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
    }

    public removeAllListeners() {
        this.listeners = {};
    }

    private emit(event: string, ...args: any[]) {
        if (!this.listeners[event]) return;
        this.listeners[event].forEach(cb => cb(...args));
    }

    public connect(url: string, token: string) {
        // If we're already connected or connecting to the same basic URL, don't restart
        // unless we are specifically disconnected.
        if (this.status === 'connected' || this.status === 'connecting') {
            console.log(`[WS] Already ${this.status}. Skipping redundant connect.`);
            return;
        }

        this.url = `${url}?token=${token}`;
        this.shouldReconnect = true;
        this._connect();
    }

    private _connect() {
        if (this.ws) {
            console.log('[WS] Closing existing socket before reconnect...');
            this.ws.close();
        }

        console.log(`[WS] Attempting Handshake: ${this.url}`);
        this.status = 'connecting';
        this.emit('status', this.status);

        try {
            this.ws = new WebSocket(this.url!);
            console.log(`[WS] WebSocket State Created: ${this.ws.readyState}`);

            this.ws.onopen = () => {
                console.log('[WS] <<< Connection Established >>>');
                this.status = 'connected';
                this.reconnectAttempts = 0;
                this.emit('status', this.status);
                this._resubscribe();
            };

            this.ws.onmessage = (event) => {
                try {
                    const msg = JSON.parse(event.data);
                    this.emit('message', msg);
                } catch (e) {
                    console.error('WS Parse Error', e);
                }
            };

            this.ws.onclose = (event) => {
                console.warn(`[WS] Connection Closed. Code: ${event.code}, Reason: ${event.reason || 'none'}, Clean: ${event.wasClean}`);
                if (this.status === 'connected') {
                    this.status = 'disconnected';
                    this.emit('status', this.status);
                }
                this._handleReconnect();
            };

            this.ws.onerror = (err) => {
                console.error('[WS] <<< Connection Error >>>', err);
                this.status = 'error';
                this.emit('status', this.status);
            };

        } catch (err) {
            console.error('Connection Failed', err);
            this._handleReconnect();
        }
    }

    private _handleReconnect() {
        if (!this.shouldReconnect) return;

        const timeout = Math.min(
            this.reconnectInterval * Math.pow(1.5, this.reconnectAttempts),
            this.maxReconnectInterval
        );

        console.log(`Reconnecting in ${timeout}ms...`);
        this.reconnectAttempts++;
        setTimeout(() => this._connect(), timeout);
    }

    public disconnect() {
        this.shouldReconnect = false;
        if (this.ws) {
            this.ws.close();
        }
    }

    public subscribe(exchange: string, symbols: string[]) {
        if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;

        const payload = { action: 'subscribe', exchange, symbols };
        this.ws.send(JSON.stringify(payload));

        symbols.forEach(s => this.subscriptions.add(`${exchange}:${s}`));
    }

    private _resubscribe() {
        if (this.subscriptions.size === 0) return;

        const exchangeMap: Record<string, string[]> = {};
        this.subscriptions.forEach(sub => {
            const [exch, sym] = sub.split(':');
            if (!exchangeMap[exch]) exchangeMap[exch] = [];
            exchangeMap[exch].push(sym);
        });

        Object.keys(exchangeMap).forEach(exch => {
            this.subscribe(exch, exchangeMap[exch]);
        });
    }
}

export const wsService = new WebSocketService();

if (typeof window !== 'undefined') {
    (window as any).ws = wsService;
}
