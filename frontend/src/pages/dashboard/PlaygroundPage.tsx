import { useState, useEffect, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '../../components/GlassCard';
import Editor, { type OnMount } from '@monaco-editor/react';
import { Play, Copy, Terminal, Loader2, Zap, BarChart3, Activity } from 'lucide-react';
import { useApi } from '../../services/api';

export default function PlaygroundPage() {
    const api = useApi();
    const { listApiKeys } = api;
    const [loading, setLoading] = useState(true);
    const [initialCode, setInitialCode] = useState('');
    const editorRef = useRef<any>(null);

    useEffect(() => {
        const fetchKeys = async () => {
            try {
                const keys = await listApiKeys();
                if (keys.length > 0) {
                    setInitialCode(JSON.stringify({
                        "url": "ws://localhost:8080/feed",
                        "apiKey": keys[0].id,
                        "apiSecret": "YOUR_SECRET_HERE",
                        "exchange": "NSE",
                        "subscribe": {
                            "symbols": ["NIFTY", "BANKNIFTY"]
                        }
                    }, null, 2));
                } else {
                    setInitialCode(`{
  "url": "ws://localhost:8080/feed",
  "apiKey": "YOUR_API_KEY_HERE",
  "apiSecret": "YOUR_API_SECRET_HERE",
  "exchange": "NSE",
  "subscribe": {
    "symbols": ["NIFTY", "BANKNIFTY"]
  }
}`);
                }
            } catch (err) {
                console.error('Failed to fetch keys:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchKeys();
    }, []);

    const [response, setResponse] = useState('');
    const [isConnected, setIsConnected] = useState(false);
    const [socket, setSocket] = useState<WebSocket | null>(null);

    const handleEditorDidMount: OnMount = (editor) => {
        editorRef.current = editor;
    };

    const handleConnect = async () => {
        if (socket) {
            socket.close();
        }

        try {
            const code = editorRef.current ? editorRef.current.getValue() : initialCode;
            const config = JSON.parse(code);
            setResponse(`[${new Date().toLocaleTimeString()}] Connecting to ${config.url}...\n`);

            // Get session token (pass config to support custom apiKey/apiSecret testing)
            const { token } = await api.fetch('/api/auth/token', {
                method: 'POST',
                body: JSON.stringify(config)
            });

            const ws = new WebSocket(`${config.url}?token=${token}`);
            setSocket(ws);

            ws.onopen = () => {
                setIsConnected(true);
                setResponse(r => r + `[${new Date().toLocaleTimeString()}] Connected.\n`);

                // Subscribe logic
                const sub = {
                    action: 'subscribe',
                    exchange: config.exchange || 'NSE',
                    symbols: config.subscribe?.symbols || ['NIFTY50']
                };
                ws.send(JSON.stringify(sub));
                setResponse(r => r + `[${new Date().toLocaleTimeString()}] Subscription sent: ${JSON.stringify(sub.symbols)}\n`);
            };

            ws.onmessage = (event) => {
                const msg = JSON.parse(event.data);
                let displayMsg = JSON.stringify(msg);

                if (msg.Type === 'MarketData' && msg.Data) {
                    displayMsg = `Tick: ${msg.Data.Symbol} @ ${msg.Data.LTP}`;
                }

                setResponse(r => r + `[${new Date().toLocaleTimeString()}] ${displayMsg}\n`);
            };

            ws.onclose = () => {
                setIsConnected(false);
                setSocket(null);
                setResponse(r => r + `[${new Date().toLocaleTimeString()}] Disconnected.\n`);
            };

        } catch (err: any) {
            setResponse(r => r + `[ERROR] ${err.message}\n`);
            setSocket(null);
        }
    };

    const editorOptions = useMemo(() => ({
        minimap: { enabled: false },
        fontSize: 13,
        lineNumbers: 'on' as const,
        scrollBeyondLastLine: false,
        automaticLayout: true,
        padding: { top: 16, bottom: 16 },
    }), []);

    const editorComponent = useMemo(() => (
        <Editor
            height="100%"
            defaultLanguage="json"
            defaultValue={initialCode}
            onMount={handleEditorDidMount}
            theme="vs-dark"
            options={editorOptions}
        />
    ), [initialCode, editorOptions]);

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-xl border border-primary/20">
                    <Terminal className="w-6 h-6 text-primary" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">WebSocket Playground</h1>
                    <p className="text-muted-foreground mt-1 text-sm">Test WebSocket connections and subscriptions</p>
                </div>
            </div>

            {/* WebSocket URL */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <GlassCard className="p-4">
                    <label className="block mb-2 text-sm text-muted-foreground font-medium">WebSocket URL</label>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value="ws://localhost:8080/feed"
                            readOnly
                            className="flex-1 px-4 py-3 rounded-lg bg-secondary border border-border font-mono text-sm text-foreground focus:outline-none"
                        />
                        <button className="px-4 py-3 rounded-lg bg-secondary hover:bg-secondary/80 border border-border transition-colors group">
                            <Copy className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                        </button>
                    </div>
                </GlassCard>
            </motion.div>

            {/* Symbol Reference Guide */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
            >
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Symbol Reference Guide</h3>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        {[
                            { name: 'RELIANCE', token: '2885' },
                            { name: 'TCS', token: '11536' },
                            { name: 'SBIN', token: '3045' },
                            { name: 'INFY', token: '1594' },
                            { name: 'HDFCBANK', token: '1333' }
                        ].map((stock) => (
                            <div key={stock.name} className="p-3 rounded-xl bg-white/5 border border-white/10 hover:border-primary/30 transition-colors group">
                                <div className="text-xs text-muted-foreground mb-1 font-medium">{stock.name}</div>
                                <div className="text-sm font-mono font-bold text-foreground group-hover:text-primary transition-colors">{stock.token}</div>
                            </div>
                        ))}
                    </div>
                    <p className="mt-4 text-[11px] text-muted-foreground italic">
                        * You can subscribe using either the **Symbol Name** or the **Token ID**. (Note: In production/real-time operation, you must subscribe via **Token ID** only).
                    </p>
                </div>
            </motion.div>

            {/* Main Playground */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Request Editor - Static Wrapper to prevent Cursor Issues */}
                <div className="rounded-2xl border border-white/10 bg-white/5 overflow-hidden h-[500px] shadow-xl backdrop-blur-sm relative">
                    <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/5 h-[65px]">
                        <h3 className="font-semibold text-foreground text-sm uppercase tracking-wider">Connection Config</h3>
                        <button
                            onClick={handleConnect}
                            disabled={loading}
                            className="px-6 py-2 rounded-lg bg-primary hover:bg-primary/90 text-white flex items-center gap-2 text-sm font-bold transition-all disabled:opacity-50 shadow-lg shadow-primary/20 active:scale-95"
                        >
                            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                            Run Config
                        </button>
                    </div>

                    <div className="bg-[#1e1e1e] h-[calc(100%-65px)]">
                        {loading ? (
                            <div className="h-full flex items-center justify-center">
                                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                            </div>
                        ) : editorComponent}
                    </div>
                </div>

                {/* Response Viewer */}
                <GlassCard className="p-0 overflow-hidden h-[500px]">
                    <div className="flex items-center justify-between p-4 border-b border-border bg-secondary/30 h-[65px]">
                        <h3 className="font-semibold text-foreground text-sm uppercase tracking-wider">Live Response</h3>
                        {isConnected && (
                            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest">Connected</span>
                            </div>
                        )}
                    </div>

                    <div className="bg-zinc-950 p-6 font-mono text-sm overflow-auto custom-scrollbar h-[calc(100%-65px)]">
                        {response ? (
                            <div className="space-y-2">
                                {response.split('\n').map((line, i) => {
                                    const time = line.match(/^\[(.*?)\]/)?.[0];
                                    const content = line.replace(/^\[(.*?)\]/, '');
                                    const isError = content.toLowerCase().includes('error');
                                    return (
                                        <div key={i} className="flex gap-3 leading-relaxed border-b border-white/5 pb-1 last:border-0 hover:bg-white/5 transition-colors px-1 -mx-1 rounded">
                                            {time && <span className="text-zinc-500 select-none shrink-0 text-xs mt-1">{time}</span>}
                                            <span className={`${isError ? 'text-rose-400 font-bold' : 'text-emerald-400'}`}>{content}</span>
                                        </div>
                                    )
                                })}
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-muted-foreground/50">
                                <Terminal className="w-16 h-16 mb-6 opacity-40 text-primary" />
                                <p className="font-medium tracking-wide">Enter configuration and click "Run Config"</p>
                            </div>
                        )}
                    </div>
                </GlassCard>
            </div>

            {/* Code Examples */}
            <GlassCard className="p-8 border-primary/10">
                <h3 className="mb-6 text-foreground font-bold uppercase tracking-widest text-xs">Example Connections</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                        { name: 'Real-time Trades', events: ['trade'], icon: Zap, color: 'text-blue-400' },
                        { name: 'Quotes + Trades', events: ['quote', 'trade'], icon: BarChart3, color: 'text-emerald-400' },
                        { name: 'Full Market Data', events: ['quote', 'trade', 'orderbook'], icon: Activity, color: 'text-accent' },
                    ].map((example, i) => {
                        const Icon = example.icon;
                        return (
                            <motion.button
                                key={example.name}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 * i }}
                                onClick={() => editorRef.current?.setValue(JSON.stringify({
                                    url: "ws://localhost:8080/feed",
                                    apiKey: "YOUR_API_KEY",
                                    subscribe: {
                                        symbols: ["NIFTY"],
                                        events: example.events
                                    }
                                }, null, 2))}
                                className="p-6 rounded-2xl bg-secondary/50 hover:bg-secondary border border-border group transition-all text-left"
                            >
                                <Icon className={`w-8 h-8 mb-4 ${example.color} transition-transform group-hover:scale-110`} />
                                <p className="font-bold text-foreground mb-2">{example.name}</p>
                                <div className="flex flex-wrap gap-2">
                                    {example.events.map(ev => (
                                        <span key={ev} className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 font-mono font-bold uppercase">
                                            {ev}
                                        </span>
                                    ))}
                                </div>
                            </motion.button>
                        );
                    })}
                </div>
            </GlassCard>
        </div>
    );
}
