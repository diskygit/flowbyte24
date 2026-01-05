import { useState } from 'react';
import { GlassCard } from '../../components/GlassCard';
import { Search, Download, Filter } from 'lucide-react';

export function Logs() {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const logs = [
    { time: '12:34:56', type: 'info', event: 'WebSocket connection established', ip: '52.12.34.56', key: 'prod-key-1' },
    { time: '12:33:12', type: 'success', event: 'API key authenticated', ip: '52.12.34.56', key: 'prod-key-1' },
    { time: '12:30:45', type: 'warning', event: 'Rate limit approached (85%)', ip: '52.12.34.57', key: 'dev-key-2' },
    { time: '12:25:33', type: 'error', event: 'Invalid subscription request', ip: '192.168.1.1', key: 'test-key-3' },
    { time: '12:20:11', type: 'info', event: 'Data export completed', ip: '52.12.34.56', key: 'prod-key-1' },
    { time: '12:15:48', type: 'success', event: 'WebSocket subscription updated', ip: '52.12.34.57', key: 'dev-key-2' },
    { time: '12:10:22', type: 'info', event: 'Connection closed normally', ip: '52.12.34.56', key: 'prod-key-1' },
    { time: '12:05:33', type: 'warning', event: 'High latency detected (150ms)', ip: '52.12.34.57', key: 'dev-key-2' },
  ];

  const typeColors = {
    info: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
    success: 'text-green-400 bg-green-500/10 border-green-500/30',
    warning: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30',
    error: 'text-red-400 bg-red-500/10 border-red-500/30',
  };

  const filteredLogs = logs.filter(log => {
    if (filter !== 'all' && log.type !== filter) return false;
    if (search && !log.event.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1>Logs & Activity</h1>
          <p className="text-muted-foreground">Monitor API activity and errors</p>
        </div>
        <button className="px-4 py-2 rounded-lg bg-secondary hover:bg-secondary/80 flex items-center gap-2">
          <Download className="w-5 h-5" />
          Export Logs
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <GlassCard>
          <label className="block mb-2">Search</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events..."
              className="w-full pl-10 pr-4 py-3 rounded-lg bg-input-background border border-border focus:border-primary focus:outline-none"
            />
          </div>
        </GlassCard>

        <GlassCard>
          <label className="block mb-2">Filter by Type</label>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-lg bg-input-background border border-border focus:border-primary focus:outline-none"
            >
              <option value="all">All Types</option>
              <option value="info">Info</option>
              <option value="success">Success</option>
              <option value="warning">Warning</option>
              <option value="error">Error</option>
            </select>
          </div>
        </GlassCard>
      </div>

      {/* Logs Table */}
      <GlassCard>
        <div className="space-y-2">
          {filteredLogs.map((log, idx) => (
            <div
              key={idx}
              className="flex items-start gap-4 p-4 rounded-lg border border-border/50 hover:bg-secondary/30 transition-colors"
            >
              <span className="font-mono text-sm text-muted-foreground w-20">{log.time}</span>
              <span className={`px-3 py-1 rounded-full border text-xs ${typeColors[log.type as keyof typeof typeColors]}`}>
                {log.type}
              </span>
              <div className="flex-1">
                <p>{log.event}</p>
                <div className="flex gap-4 mt-1">
                  <span className="text-sm text-muted-foreground">IP: {log.ip}</span>
                  <span className="text-sm text-muted-foreground">Key: {log.key}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredLogs.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <p>No logs found matching your filters</p>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
