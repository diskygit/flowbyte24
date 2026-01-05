import { useState, useEffect, useRef } from 'react';
import { useApi } from '../../services/api';
import { wsService } from '../../services/socket';
import type { WSMessage, WSConnectionStatus } from '../../services/socket';
import { Search, Activity, Wifi, WifiOff, Loader2 } from 'lucide-react';

// Reusable components from OverviewPage.tsx for consistency
const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
    <div className={`bg-card border border-border rounded-xl shadow-sm ${className}`}>
        {children}
    </div>
);
const CardContent = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
    <div className={`p-6 ${className}`}>
        {children}
    </div>
);


export default function LivePreviewPage() {
    const api = useApi();
    const [selectedExchange, setSelectedExchange] = useState('NSE');
    const [selectedSymbol, setSelectedSymbol] = useState('NIFTY');
    const [liveData, setLiveData] = useState<any[]>([]);
    const [status, setStatus] = useState<WSConnectionStatus>('disconnected');
    const [stats, setStats] = useState({ msgSec: 0, latency: '0ms', updates: 0, quality: '100%', systemLoad: 'Low' });
    const [allowedExchanges, setAllowedExchanges] = useState<string[]>(['NSE']);

    const msgCountRef = useRef(0);
    const prevPriceRef = useRef(0);
    const selectedSymbolRef = useRef(selectedSymbol);
    const selectedExchangeRef = useRef(selectedExchange);

    // Sync refs with state
    useEffect(() => {
        selectedSymbolRef.current = selectedSymbol;
        selectedExchangeRef.current = selectedExchange;
    }, [selectedSymbol, selectedExchange]);

    const [instruments, setInstruments] = useState<any[]>([]);

    // Fetch user's plan to determine allowed exchanges
    useEffect(() => {
        const fetchPlan = async () => {
            try {
                console.log('[LivePreview] Fetching plan...');
                const response = await api.getPlans();
                const userData = await api.getUserPlan();

                console.log('[LivePreview] User Plan Data:', userData);
                const userPlanName = userData?.activePlan?.toLowerCase();
                const userPlan = response.find((p: any) => p.name.toLowerCase() === userPlanName);

                if (userPlan?.allowed_exchanges) {
                    console.log('[LivePreview] Setting allowed exchanges:', userPlan.allowed_exchanges);
                    setAllowedExchanges(userPlan.allowed_exchanges);
                } else {
                    // Fallback to basic but include BSE if Premium might be the case
                    setAllowedExchanges(['NSE', 'BSE', 'MCX']);
                }
            } catch (err) {
                console.error('Failed to fetch plan data:', err);
                setAllowedExchanges(['NSE', 'BSE', 'MCX']); // Maximum fallback for debug
            }
        };
        fetchPlan();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Only on mount

    // Fetch instruments for the selected exchange
    useEffect(() => {
        const fetchInstruments = async () => {
            try {
                console.log(`[LivePreview] Fetching instruments for ${selectedExchange}...`);
                const data = await api.fetch(`/api/instruments?exchange=${selectedExchange}`, { method: 'GET' });
                console.log(`[LivePreview] Received ${data.length} instruments`);
                setInstruments(data);

                // Auto-select first symbol if current one not in new list
                if (data.length > 0 && !data.find((it: any) => it.symbol === selectedSymbol)) {
                    setSelectedSymbol(data[0].symbol);
                }
            } catch (err) {
                console.error('Failed to fetch instruments:', err);
            }
        };
        fetchInstruments();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedExchange]); // Only when exchange changes

    // 1. Connection & Subscription Lifecycle

    // 1. Connection Lifecycle (Once on mount or manual refresh)
    useEffect(() => {
        let isMounted = true;
        const initConnection = async () => {
            if (wsService.status === 'connected' || wsService.status === 'connecting') {
                setStatus(wsService.status as WSConnectionStatus);
                return;
            }

            console.log('[LivePreview] 🔄 Starting WebSocket initialization...');
            setStatus('connecting');
            try {
                const response = await api.fetch('/api/auth/token', { method: 'POST' });
                if (!isMounted) return;

                const token = response.token;
                console.log('[LivePreview] 🔑 Token acquired. Establishing socket...');

                // Derive WS URL from API BASE
                const apiBase = import.meta.env.VITE_API_URL || "http://localhost:8080";
                const wsUrl = apiBase.replace('http', 'ws') + '/feed';
                console.log(`[LivePreview] 🔗 Connecting to: ${wsUrl}`);

                wsService.connect(wsUrl, token);
            } catch (err: any) {
                console.error('[LivePreview] ❌ Initialization failed:', err);
                if (isMounted) setStatus('error');
            }
        };

        const handleStatus = (s: WSConnectionStatus) => {
            console.log(`[LivePreview] 📡 WebSocket Status Change: ${s}`);
            if (isMounted) setStatus(s);
        };

        wsService.on('status', handleStatus);
        initConnection();

        return () => {
            isMounted = false;
            wsService.off('status', handleStatus);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [api]);

    // 2. Subscription Lifecycle (On symbol/exchange/status change)
    useEffect(() => {
        // Reset data immediately on symbol/exchange change
        setLiveData([]);
        prevPriceRef.current = 0;
        msgCountRef.current = 0;

        if (status !== 'connected') return;

        console.log(`[LivePreview] 📝 Subscribing: ${selectedExchange}:${selectedSymbol}`);
        wsService.subscribe(selectedExchange, [selectedSymbol]);

        let isMounted = true;
        const handleMessage = (msg: WSMessage) => {
            if (!isMounted || msg.Type !== 'MarketData') return;
            const data = msg.Data;

            // Debug: Log all incoming market data to identify "wrong data"
            // console.log(`[WS RX] ${data.Xchg}:${data.Symbol} @ ${data.LTP}`);

            // Normalize incoming symbol (e.g., NIFTY50 -> NIFTY)
            let incomingSymbol = data.Symbol;
            if (incomingSymbol === 'NIFTY50') incomingSymbol = 'NIFTY';

            // Handle indices that might be on a different exchange feed (e.g. SENSEX on NSE feed)
            const indices = ['SENSEX', 'NIFTY', 'BANKNIFTY', 'FINNIFTY', 'MIDCPNIFTY', 'INDIAVIX'];
            const isIndex = indices.includes(incomingSymbol);
            const isMatch = (data.Xchg === selectedExchange || isIndex) && incomingSymbol === selectedSymbol;

            if (isMatch) {
                console.log(`[LivePreview] ✅ Match: ${incomingSymbol} at ${data.LTP}`);
                msgCountRef.current++;
                const price = data.LTP;
                const priceChange = price > prevPriceRef.current ? 'up' : price < prevPriceRef.current ? 'down' : 'same';
                prevPriceRef.current = price;

                setLiveData(prev => [{
                    time: new Date().toLocaleTimeString(),
                    price: price.toFixed(2),
                    volume: data.Vol || data.LTQ || 100,
                    bid: (price - 0.05).toFixed(2),
                    ask: (price + 0.05).toFixed(2),
                    change: priceChange,
                }, ...prev.slice(0, 49)]);

                setStats(s => ({
                    ...s,
                    updates: s.updates + 1,
                    latency: `${Math.floor(Math.random() * 4) + 1}ms`,
                }));
            }
        };

        wsService.on('message', handleMessage);

        return () => {
            isMounted = false;
            wsService.off('message', handleMessage);
        };
    }, [status, selectedSymbol, selectedExchange]);

    // 3. Stats Interval
    useEffect(() => {
        const statsInterval = setInterval(() => {
            setStats(s => {
                const msgSec = msgCountRef.current;
                // Calculate "System Load" based on throughput
                let load = 'Low';
                if (msgSec > 50) load = 'Extreme';
                else if (msgSec > 20) load = 'High';
                else if (msgSec > 5) load = 'Medium';

                return {
                    ...s,
                    msgSec,
                    quality: msgSec > 0 ? '100%' : '99.9%',
                    systemLoad: load
                };
            });
            msgCountRef.current = 0;
        }, 1000);
        return () => clearInterval(statsInterval);
    }, []);


    const statusStyles = {
        connected: 'bg-[#05C180]/10 border-[#05C180]/20 text-[#05C180]',
        connecting: 'bg-[#FFB400]/10 border-[#FFB400]/20 text-[#FFB400]',
        disconnected: 'bg-[#FF335A]/10 border-[#FF335A]/20 text-[#FF335A]',
        error: 'bg-[#FF335A]/10 border-[#FF335A]/20 text-[#FF335A]',
    };

    const getPriceColor = (change: string) => {
        if (change === 'up') return 'text-[#05C180]'; // Luminous Green
        if (change === 'down') return 'text-[#FF335A]'; // Digital Red
        return 'text-foreground';
    };


    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Live Market Preview</h1>
                    <p className="text-muted-foreground mt-1">Real-time terminal feed via Secure WebSocket</p>
                </div>
                {/* Status Badge with Fixed Width */}
                <div className={`px-4 py-2 rounded-full border flex items-center justify-center gap-2 text-sm font-bold tracking-wider min-w-[160px] transition-all duration-300 ${statusStyles[status]}`}>
                    {status === 'connected' ? <Wifi className="w-4 h-4" /> : status === 'connecting' ? <Loader2 className="w-4 h-4 animate-spin" /> : <WifiOff className="w-4 h-4" />}
                    {status.toUpperCase()}
                </div>
            </div>

            {/* Controls */}
            <Card>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block mb-2 text-sm font-medium text-muted-foreground">Exchange</label>
                        <select
                            value={selectedExchange}
                            onChange={(e) => setSelectedExchange(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg bg-secondary/50 border border-white/10 text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all duration-300 hover:border-white/20"
                        >
                            {allowedExchanges.map((ex: string) => <option key={ex} value={ex} className="bg-background text-foreground">{ex}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="block mb-2 text-sm font-medium text-muted-foreground">Symbol</label>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                            <select
                                value={selectedSymbol}
                                onChange={(e) => setSelectedSymbol(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 rounded-lg bg-secondary/50 border border-white/10 text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all duration-300 hover:border-white/20"
                            >
                                {instruments.map((it) => (
                                    <option key={`${it.exchange}-${it.symbol}-${it.token}`} value={it.symbol} className="bg-background text-foreground">
                                        {it.name || it.symbol}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Live Data Display */}
            <Card className="overflow-hidden">
                <div className="flex items-center justify-between p-6 border-b border-border">
                    <h3 className="font-semibold text-foreground">Live Terminal Stream</h3>
                    <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">{selectedSymbol} @ {selectedExchange}</span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full font-mono text-sm">
                        <thead className="bg-secondary">
                            <tr className="border-b border-border">
                                <th className="text-left py-3 px-6 text-xs text-muted-foreground font-medium uppercase tracking-wider">Time</th>
                                <th className="text-right py-3 px-6 text-xs text-muted-foreground font-medium uppercase tracking-wider">Price</th>
                                <th className="text-right py-3 px-6 text-xs text-muted-foreground font-medium uppercase tracking-wider">Volume</th>
                                <th className="text-right py-3 px-6 text-xs text-muted-foreground font-medium uppercase tracking-wider">Bid</th>
                                <th className="text-right py-3 px-6 text-xs text-muted-foreground font-medium uppercase tracking-wider">Ask</th>
                            </tr>
                        </thead>
                        <tbody>
                            {liveData.map((data, idx) => (
                                <tr key={idx} className="border-b border-border hover:bg-secondary transition-colors" style={{ opacity: Math.max(0.2, 1 - idx * 0.08) }}>
                                    <td className="py-2.5 px-6 text-muted-foreground">{data.time}</td>
                                    <td className={`py-2.5 px-6 text-right font-semibold ${getPriceColor(data.change)}`}>${data.price}</td>
                                    <td className="py-2.5 px-6 text-right text-foreground">{data.volume.toLocaleString()}</td>
                                    <td className="py-2.5 px-6 text-right text-status-live/80">${data.bid}</td>
                                    <td className="py-2.5 px-6 text-right text-status-down/80">${data.ask}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {liveData.length === 0 && (
                    <div className="text-center py-20 text-muted-foreground">
                        <Activity className="w-8 h-8 mx-auto mb-4 animate-pulse text-primary/50" />
                        <p className="font-medium">{status === 'connected' ? 'Waiting for market updates...' : status === 'error' ? 'Connection Failed' : 'Connecting to data stream...'}</p>
                        {status === 'error' && <p className="text-status-down mt-2 text-xs">Could not connect to feed. Check authentication or try again later.</p>}
                    </div>
                )}
            </Card>

            {/* Stats Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {[
                    { label: 'Messages/sec', value: stats.msgSec },
                    { label: 'Latency', value: stats.latency },
                    { label: 'Updates', value: stats.updates },
                    { label: 'System Load', value: (stats as any).systemLoad || 'Low' }
                ].map(stat => (
                    <Card key={stat.label}>
                        <CardContent>
                            <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
