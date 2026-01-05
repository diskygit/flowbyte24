import { useState } from 'react';
import { GlassCard } from '../../components/GlassCard';
import Editor from '@monaco-editor/react';
import { Play, Copy } from 'lucide-react';

export function Playground() {
  const [connectionCode, setConnectionCode] = useState(`{
  "url": "wss://api.marketdata.io/v1/stream",
  "apiKey": "pk_live_a1b2c3d4e5f6",
  "subscribe": {
    "symbols": ["AAPL", "MSFT", "GOOGL"],
    "events": ["trade", "quote"]
  }
}`);

  const [response, setResponse] = useState('');
  const [isConnected, setIsConnected] = useState(false);

  const handleConnect = () => {
    setIsConnected(true);
    setResponse(`[12:34:56] Connected to WebSocket
[12:34:57] Subscribed to AAPL, MSFT, GOOGL
[12:34:58] {"event":"trade","symbol":"AAPL","price":185.23,"volume":1000,"time":"2024-12-22T12:34:58Z"}
[12:34:59] {"event":"quote","symbol":"MSFT","bid":420.15,"ask":420.18,"time":"2024-12-22T12:34:59Z"}
[12:35:00] {"event":"trade","symbol":"GOOGL","price":142.87,"volume":500,"time":"2024-12-22T12:35:00Z"}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1>WebSocket Playground</h1>
        <p className="text-muted-foreground">Test WebSocket connections and subscriptions</p>
      </div>

      {/* WebSocket URL */}
      <GlassCard>
        <label className="block mb-2">WebSocket URL</label>
        <div className="flex gap-2">
          <input
            type="text"
            value="wss://api.marketdata.io/v1/stream"
            readOnly
            className="flex-1 px-4 py-3 rounded-lg bg-input-background border border-border font-mono text-sm"
          />
          <button className="px-4 py-3 rounded-lg bg-secondary hover:bg-secondary/80">
            <Copy className="w-5 h-5" />
          </button>
        </div>
      </GlassCard>

      {/* Main Playground */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Request Editor */}
        <GlassCard>
          <div className="flex items-center justify-between mb-4">
            <h3>Connection Config</h3>
            <button
              onClick={handleConnect}
              className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 flex items-center gap-2"
            >
              <Play className="w-4 h-4" />
              Connect
            </button>
          </div>
          
          <div className="rounded-lg overflow-hidden border border-border">
            <Editor
              height="400px"
              defaultLanguage="json"
              value={connectionCode}
              onChange={(value) => setConnectionCode(value || '')}
              theme="vs-dark"
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                automaticLayout: true,
              }}
            />
          </div>
        </GlassCard>

        {/* Response Viewer */}
        <GlassCard>
          <div className="flex items-center justify-between mb-4">
            <h3>Live Response</h3>
            {isConnected && (
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-sm text-green-400">Connected</span>
              </div>
            )}
          </div>
          
          <div className="rounded-lg bg-[#1e1e1e] border border-border p-4 h-[400px] overflow-auto">
            <pre className="font-mono text-sm text-foreground whitespace-pre-wrap">
              {response || 'Click "Connect" to start receiving data...'}
            </pre>
          </div>
        </GlassCard>
      </div>

      {/* Code Examples */}
      <GlassCard>
        <h3 className="mb-4">Example Connections</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { name: 'Real-time Trades', events: ['trade'] },
            { name: 'Quotes + Trades', events: ['quote', 'trade'] },
            { name: 'Full Market Data', events: ['quote', 'trade', 'orderbook'] },
          ].map((example) => (
            <button
              key={example.name}
              onClick={() => setConnectionCode(JSON.stringify({
                url: "wss://api.marketdata.io/v1/stream",
                apiKey: "pk_live_a1b2c3d4e5f6",
                subscribe: {
                  symbols: ["AAPL"],
                  events: example.events
                }
              }, null, 2))}
              className="p-4 rounded-lg bg-secondary hover:bg-secondary/80 text-left"
            >
              <p className="font-medium mb-1">{example.name}</p>
              <p className="text-sm text-muted-foreground">
                {example.events.join(', ')}
              </p>
            </button>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
