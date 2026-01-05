import { EventEmitter } from 'events';

export class MockConnector extends EventEmitter {
    private url: string;
    private _isConnected: boolean = false;
    private activeSubscriptions: Map<string, any> = new Map(); // Symbol -> { price: number, tkn: string }
    private timer: NodeJS.Timeout | null = null;

    constructor(url: string, loginId: string, password: string) {
        super();
        this.url = url;
    }

    public isConnected() { return this._isConnected; }

    public connect() {
        console.log('[MockConnector] Simulating connection...');
        setTimeout(() => {
            console.log('[MockConnector] Connected.');
            this._isConnected = true;
            this.emit('open');
            this.startDataGeneration();
        }, 500);
    }

    public subscribe(items: { Xchg: string; Tkn: string | number; Symbol: string }[], feedType: number = 1) {
        console.log(`[MockConnector] Subscribing: ${items.map(i => i.Symbol).join(', ')}`);
        items.forEach(item => {
            if (!this.activeSubscriptions.has(item.Symbol)) {
                let basePrice = 1000;
                if (item.Symbol.includes('NIFTY')) basePrice = 24500;
                if (item.Symbol.includes('BANK')) basePrice = 52000;
                if (item.Symbol.includes('RELIANCE')) basePrice = 2900;
                if (item.Symbol.includes('SENSEX')) basePrice = 81000;
                if (item.Symbol.includes('CRUDEOIL')) basePrice = 6500;
                if (item.Symbol.includes('GOLD')) basePrice = 72000;

                this.activeSubscriptions.set(item.Symbol, {
                    price: basePrice,
                    tkn: item.Tkn,
                    xchg: item.Xchg,
                    symbol: item.Symbol
                });
            }
        });
    }

    private startDataGeneration() {
        if (this.timer) clearInterval(this.timer);
        this.timer = setInterval(() => {
            this.activeSubscriptions.forEach((data, sym) => {
                // Random walk
                const change = (Math.random() - 0.5) * (data.price * 0.001); // 0.1% fluctuation
                data.price += change;

                const payload = {
                    Type: 'MarketData',
                    Data: {
                        Xchg: data.xchg,
                        Symbol: data.symbol,
                        LTP: parseFloat(data.price.toFixed(2)),
                        Tkn: data.tkn
                    }
                };
                this.emit('marketData', payload);
            });
        }, 500); // 2 ticks per second per symbol
    }
}
