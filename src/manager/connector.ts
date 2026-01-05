import WebSocket from 'ws';
import { Envelope, LoginRequest, TokenRequest, InfoRequest } from './types';
import dotenv from 'dotenv';
import { EventEmitter } from 'events';
import { logger } from '../logger';

dotenv.config();

export class UpstreamConnector extends EventEmitter {
    private ws: WebSocket | null = null;
    private url: string;
    private loginId: string;
    private password: string;
    private heartbeatInterval: NodeJS.Timeout | null = null;
    private connected: boolean = false;
    private tokenMap: Map<string, string> = new Map();
    private activeSubscriptions: Set<string> = new Set(); // Internal registry for resubs

    constructor(url: string, loginId: string, password: string) {
        super();
        this.url = url;
        this.loginId = loginId;
        this.password = password;
    }

    public isConnected() {
        return this.connected;
    }

    public connect() {
        console.log(`[Upstream] Connecting to ${this.url}...`);
        this.ws = new WebSocket(this.url);

        this.ws.on('open', () => {
            console.log('[Upstream] Connected.');
            this.connected = true;
            this.emit('open'); // Notify index.ts
            this.login();
        });

        this.ws.on('message', (data: WebSocket.RawData) => {
            const raw = data.toString();
            console.log(`[Upstream Raw]: ${raw}`); // Debug enabled
            try {
                const msg = JSON.parse(raw) as Envelope;
                this.handleMessage(msg);
            } catch (err) {
                console.error('[Upstream] Parse Error:', err, 'Raw:', raw);
            }
        });

        this.ws.on('close', () => {
            console.log('[Upstream] Disconnected.');
            this.connected = false;
            this.emit('close'); // Notify index.ts
            this.stopHeartbeat();
            // Simple reconnect logic (exponential backoff could be better)
            setTimeout(() => this.connect(), 5000);
        });

        this.ws.on('error', (err) => {
            console.error('[Upstream] Error:', err.message);
        });
    }

    private login() {
        const loginReq: LoginRequest = {
            Type: 'Login',
            Data: {
                LoginId: this.loginId,
                Password: this.password,
            },
        };
        this.send(loginReq);
    }

    private handleMessage(msg: Envelope) {
        switch (msg.Type) {
            case 'Login':
                if (msg.Data.Error && msg.Data.Error.trim() !== '') {
                    logger.error(`[Upstream] Login Failed: ${msg.Data.Error}`);
                } else {
                    logger.info(`[Upstream] Login Successful. Exchanges: ${msg.Data.Xchgs}`);
                    this.startHeartbeat();
                    this.resubscribe();
                }
                break;
            case 'FeedStatus':
                const statuses = Array.isArray(msg.Data) ? msg.Data : [msg.Data];
                statuses.forEach((st: any) => {
                    if (st.Status === false) {
                        logger.warn(`[Upstream] Feed ${st.Xchg} is restricted/offline.`);
                    }
                });
                break;
            case 'MarketData':
                if (!msg.Data) return;
                const reqXchg = msg.Data.Xchg; // e.g., NSECM, BSE
                const tkn = String(msg.Data.Tkn || '');

                // Try multiple key variations to find the symbol
                const keyVariations = [
                    `${reqXchg}:${tkn}`,
                    `NSECM:${tkn}`,
                    `NSEFO:${tkn}`,
                    `BSECM:${tkn}`,
                    `BSE:${tkn}`,
                    `MCXFO:${tkn}`,
                    `MCX:${tkn}`,
                    tkn // Fallback: just the token
                ];

                let mappedSym = '';
                for (const key of keyVariations) {
                    if (this.tokenMap.has(key)) {
                        mappedSym = this.tokenMap.get(key)!;
                        break;
                    }
                }

                if (!msg.Data.Symbol && mappedSym) {
                    msg.Data.Symbol = mappedSym;
                }

                // DEBUG: Log BSE data
                if (reqXchg === 'BSE' || reqXchg === 'BSECM') {
                    console.log(`[DEBUG BSE] Token: ${tkn}, MappedSym: ${mappedSym}, Symbol: ${msg.Data.Symbol}`);
                }

                // Normalize exchange back to common name for internal routing
                if (msg.Data.Xchg === 'NSECM' || msg.Data.Xchg === 'NSEFO') {
                    msg.Data.Xchg = 'NSE';
                } else if (msg.Data.Xchg === 'BSECM' || msg.Data.Xchg === 'BSEFO' || msg.Data.Xchg === 'BSE') {
                    msg.Data.Xchg = 'BSE';
                } else if (msg.Data.Xchg === 'MCXFO' || msg.Data.Xchg === 'MCX') {
                    msg.Data.Xchg = 'MCX';
                }
                this.emit('marketData', msg);
                break;
            case 'IndexData':
                const items = Array.isArray(msg.Data) ? msg.Data : [msg.Data];
                items.forEach((idx: any) => {
                    let sym = idx.Symbol;
                    if (sym === 'NIFTY50') sym = 'NIFTY';
                    if (sym === 'NIFTYBANK') sym = 'BANKNIFTY';

                    this.emit('marketData', {
                        Type: 'MarketData',
                        Data: {
                            Xchg: 'NSE',
                            Symbol: sym,
                            LTP: idx.Price,
                            O: idx.O, H: idx.H, L: idx.L, C: idx.C
                        }
                    });
                });
                break;
            case 'Depth':
                break;
            case 'Info':
                if (msg.Data.InfoType !== 'HB') {
                    logger.info(`[Upstream Info] ${msg.Data.InfoMsg}`);
                }
                break;
            default:
                // logger.debug(`[Upstream] Other msg: ${msg.Type}`);
                break;
        }
    }

    private startHeartbeat() {
        this.stopHeartbeat();
        console.log('[Upstream] Starting Heartbeat (60s)...');
        this.heartbeatInterval = setInterval(() => {
            const hb: InfoRequest = {
                Type: 'Info',
                Data: {
                    InfoType: 'HB',
                    InfoMsg: 'HEARTBEAT',
                },
            };
            this.send(hb);
        }, 60000); // 1 minute
    }

    private stopHeartbeat() {
        if (this.heartbeatInterval) {
            clearInterval(this.heartbeatInterval);
            this.heartbeatInterval = null;
        }
    }

    private resubscribe() {
        if (this.activeSubscriptions.size === 0) return;
        logger.info(`[Upstream] Restoring ${this.activeSubscriptions.size} subscriptions...`);

        // Group by FeedType to minimize packets
        const subsByType: Record<number, any[]> = {};

        this.activeSubscriptions.forEach(subStr => {
            const [xchg, symbol, tkn, type] = subStr.split('|');
            const feedType = parseInt(type);
            if (!subsByType[feedType]) subsByType[feedType] = [];
            subsByType[feedType].push({ Xchg: xchg, Symbol: symbol, Tkn: tkn });
        });

        Object.entries(subsByType).forEach(([type, items]) => {
            this._sendSubscription(items, parseInt(type));
        });
    }

    public subscribe(items: { Xchg: string; Tkn: string | number; Symbol: string }[], feedType: number = 1) {
        items.forEach(it => {
            const tknStr = String(it.Tkn);
            this.tokenMap.set(`${it.Xchg}:${tknStr}`, it.Symbol);

            // Register for resubscribe logic (including type)
            const subKey = `${it.Xchg}|${it.Symbol}|${tknStr}|${feedType}`;
            if (!this.activeSubscriptions.has(subKey)) {
                console.log(`[Upstream Map] Token ${it.Xchg}:${it.Tkn} -> ${it.Symbol} [Type: ${feedType}]`);
                this.activeSubscriptions.add(subKey);
            }
        });

        this._sendSubscription(items, feedType);
    }

    private _sendSubscription(items: { Xchg: string; Tkn: string | number; Symbol: string }[], feedType: number) {
        const mappedQuotes = items.map(it => {
            let sym = it.Symbol;
            // Map internal names back to Upstream names
            if (sym === 'NIFTY') sym = 'NIFTY50';
            if (sym === 'BANKNIFTY') sym = 'NIFTYBANK';
            if (sym === 'FINNIFTY') sym = 'NIFTY_FIN';
            if (sym === 'MIDCPNIFTY') sym = 'MIDCPNIFTY_IDX';

            return {
                Xchg: it.Xchg,
                Symbol: sym,
                Tkn: String(it.Tkn)
            };
        });

        const req = {
            Type: 'TokenRequest',
            Data: {
                SubType: true,
                FeedType: feedType,
                quotes: mappedQuotes
            },
        };

        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            console.log(`[Upstream] Sending Subscription: ${JSON.stringify(req)}`);
            this.ws.send(JSON.stringify(req));
        } else {
            console.log(`[Upstream] Socket not ready. Subscription queued in registry.`);
        }
    }

    private send(msg: any) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify(msg));
        }
    }
}
