import { GlassCard } from '../../components/GlassCard';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Calendar } from 'lucide-react';

const weeklyData = [
  { day: 'Mon', messages: 45000, errors: 120 },
  { day: 'Tue', messages: 52000, errors: 85 },
  { day: 'Wed', messages: 49000, errors: 92 },
  { day: 'Thu', messages: 61000, errors: 110 },
  { day: 'Fri', messages: 58000, errors: 95 },
  { day: 'Sat', messages: 35000, errors: 45 },
  { day: 'Sun', messages: 28000, errors: 38 },
];

const hourlyData = Array.from({ length: 24 }, (_, i) => ({
  hour: `${i}:00`,
  load: Math.floor(Math.random() * 100),
}));

export function Usage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1>Usage & Limits</h1>
          <p className="text-muted-foreground">Monitor your API usage and rate limits</p>
        </div>
        <button className="px-4 py-2 rounded-lg bg-secondary hover:bg-secondary/80 flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Last 7 days
        </button>
      </div>

      {/* Current Usage */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Messages Today', value: '48.2K', limit: '100K', percent: 48 },
          { label: 'Current Rate', value: '45/sec', limit: '100/sec', percent: 45 },
          { label: 'Bandwidth', value: '2.1 GB', limit: '10 GB', percent: 21 },
          { label: 'Error Rate', value: '0.2%', limit: '< 1%', percent: 20 },
        ].map((metric) => (
          <GlassCard key={metric.label}>
            <p className="text-sm text-muted-foreground mb-2">{metric.label}</p>
            <div className="flex items-end gap-2 mb-3">
              <span className="text-2xl font-bold">{metric.value}</span>
              <span className="text-sm text-muted-foreground mb-1">/ {metric.limit}</span>
            </div>
            <div className="w-full bg-secondary rounded-full h-2">
              <div
                className={`h-2 rounded-full ${metric.percent > 80 ? 'bg-destructive' : 'bg-primary'}`}
                style={{ width: `${metric.percent}%` }}
              />
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Weekly Chart */}
      <GlassCard>
        <h3 className="mb-4">Message Traffic (7 Days)</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weeklyData}>
              <defs>
                <linearGradient id="colorMessages" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="day" stroke="#94A3B8" />
              <YAxis stroke="#94A3B8" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1A1F2E',
                  border: '1px solid rgba(59, 130, 246, 0.2)',
                  borderRadius: '0.5rem',
                }}
              />
              <Area
                type="monotone"
                dataKey="messages"
                stroke="#3B82F6"
                fill="url(#colorMessages)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      {/* Load Heatmap */}
      <GlassCard>
        <h3 className="mb-4">Hourly Load Distribution</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={hourlyData}>
              <XAxis dataKey="hour" stroke="#94A3B8" />
              <YAxis stroke="#94A3B8" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1A1F2E',
                  border: '1px solid rgba(59, 130, 246, 0.2)',
                  borderRadius: '0.5rem',
                }}
              />
              <Bar dataKey="load" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      {/* Rate Limit Warnings */}
      <GlassCard>
        <h3 className="mb-4">Recent Warnings</h3>
        <div className="space-y-3">
          {[
            { time: '2 hours ago', message: 'Approaching rate limit (85%)', severity: 'warning' },
            { time: '1 day ago', message: 'High error rate detected (0.9%)', severity: 'warning' },
          ].map((warning, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3 p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/30"
            >
              <div className="w-2 h-2 rounded-full bg-yellow-500 mt-2" />
              <div className="flex-1">
                <p className="text-yellow-400">{warning.message}</p>
                <p className="text-sm text-muted-foreground">{warning.time}</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
