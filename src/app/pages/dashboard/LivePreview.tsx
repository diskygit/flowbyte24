import { useState, useEffect } from 'react';
import { GlassCard } from '../../components/GlassCard';
import { Search, Activity } from 'lucide-react';

export function LivePreview() {
  const [selectedExchange, setSelectedExchange] = useState('Exchange 1');
  const [selectedSymbol, setSelectedSymbol] = useState('AAPL');
  const [liveData, setLiveData] = useState<any[]>([]);

  const exchanges = ['Exchange 1', 'Exchange 2'];
  const symbols = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA'];

  useEffect(() => {
    const interval = setInterval(() => {
      const newData = {
        time: new Date().toLocaleTimeString(),
        price: (Math.random() * 200 + 100).toFixed(2),
        volume: Math.floor(Math.random() * 10000),
        bid: (Math.random() * 200 + 100).toFixed(2),
        ask: (Math.random() * 200 + 100).toFixed(2),
      };
      setLiveData((prev) => [newData, ...prev.slice(0, 49)]);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1>Live Market Preview</h1>
        <p className="text-muted-foreground">Stream real-time market data</p>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <GlassCard>
          <label className="block mb-2">Exchange</label>
          <select
            value={selectedExchange}
            onChange={(e) => setSelectedExchange(e.target.value)}
            className="w-full px-4 py-3 rounded-lg bg-input-background border border-border focus:border-primary focus:outline-none"
          >
            {exchanges.map((ex) => (
              <option key={ex} value={ex}>{ex}</option>
            ))}
          </select>
        </GlassCard>

        <GlassCard>
          <label className="block mb-2">Symbol</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <select
              value={selectedSymbol}
              onChange={(e) => setSelectedSymbol(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-lg bg-input-background border border-border focus:border-primary focus:outline-none"
            >
              {symbols.map((sym) => (
                <option key={sym} value={sym}>{sym}</option>
              ))}
            </select>
          </div>
        </GlassCard>
      </div>

      {/* Live Data Display */}
      <GlassCard glow>
        <div className="flex items-center justify-between mb-4">
          <h3>Live Stream</h3>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-sm text-green-400">Streaming</span>
            <Activity className="w-5 h-5 text-green-400" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full font-mono text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 px-4">Time</th>
                <th className="text-right py-2 px-4">Price</th>
                <th className="text-right py-2 px-4">Volume</th>
                <th className="text-right py-2 px-4">Bid</th>
                <th className="text-right py-2 px-4">Ask</th>
              </tr>
            </thead>
            <tbody>
              {liveData.map((data, idx) => (
                <tr
                  key={idx}
                  className="border-b border-border/50 hover:bg-secondary/50 transition-colors"
                  style={{ opacity: 1 - idx * 0.02 }}
                >
                  <td className="py-2 px-4 text-muted-foreground">{data.time}</td>
                  <td className="py-2 px-4 text-right text-primary">${data.price}</td>
                  <td className="py-2 px-4 text-right text-cyan-400">{data.volume.toLocaleString()}</td>
                  <td className="py-2 px-4 text-right text-green-400">${data.bid}</td>
                  <td className="py-2 px-4 text-right text-red-400">${data.ask}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {liveData.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <Activity className="w-12 h-12 mx-auto mb-4 animate-pulse" />
            <p>Connecting to data stream...</p>
          </div>
        )}
      </GlassCard>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <GlassCard>
          <p className="text-sm text-muted-foreground mb-1">Messages/sec</p>
          <p className="text-2xl font-bold text-primary">24</p>
        </GlassCard>
        <GlassCard>
          <p className="text-sm text-muted-foreground mb-1">Latency</p>
          <p className="text-2xl font-bold text-green-400">0.8ms</p>
        </GlassCard>
        <GlassCard>
          <p className="text-sm text-muted-foreground mb-1">Updates</p>
          <p className="text-2xl font-bold text-cyan-400">{liveData.length}</p>
        </GlassCard>
        <GlassCard>
          <p className="text-sm text-muted-foreground mb-1">Data Quality</p>
          <p className="text-2xl font-bold text-accent">100%</p>
        </GlassCard>
      </div>
    </div>
  );
}
