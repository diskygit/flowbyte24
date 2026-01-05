import { GlassCard } from '../../components/GlassCard';
import { StatusBadge } from '../../components/StatusBadge';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Activity, Key, Users, Database } from 'lucide-react';

const usageData = [
  { hour: '00:00', messages: 1200 },
  { hour: '04:00', messages: 800 },
  { hour: '08:00', messages: 2400 },
  { hour: '12:00', messages: 3200 },
  { hour: '16:00', messages: 2800 },
  { hour: '20:00', messages: 1600 },
];

export function Overview() {
  const stats = [
    { icon: Users, label: 'Active Plan', value: 'Pro', color: 'text-primary' },
    { icon: Key, label: 'API Keys', value: '3', color: 'text-accent' },
    { icon: Activity, label: 'Connected Clients', value: '12', color: 'text-green-400' },
    { icon: Database, label: 'Data Usage (24h)', value: '2.4M', color: 'text-cyan-400' },
  ];

  const systemStatus = [
    { name: 'Exchange 1', status: 'live' as const },
    { name: 'Exchange 2', status: 'live' as const },
    { name: 'Manager', status: 'live' as const },
  ];

  const recentActivity = [
    { time: '2 min ago', event: 'API key "prod-key-1" connected', type: 'info' },
    { time: '15 min ago', event: 'WebSocket session started', type: 'info' },
    { time: '1 hour ago', event: 'Rate limit approached (85%)', type: 'warning' },
    { time: '3 hours ago', event: 'Data export completed', type: 'success' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1>Dashboard Overview</h1>
        <p className="text-muted-foreground">Monitor your API usage and system health</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <GlassCard key={stat.label}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold">{stat.value}</p>
                </div>
                <Icon className={`w-8 h-8 ${stat.color}`} />
              </div>
            </GlassCard>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Status */}
        <GlassCard>
          <h3 className="mb-4">System Status</h3>
          <div className="space-y-3">
            {systemStatus.map((system) => (
              <div key={system.name} className="flex items-center justify-between">
                <span>{system.name}</span>
                <StatusBadge status={system.status} label={system.status} />
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Recent Activity */}
        <GlassCard>
          <h3 className="mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {recentActivity.map((activity, idx) => (
              <div key={idx} className="flex items-start gap-3 pb-3 border-b border-border/50 last:border-0">
                <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                <div className="flex-1">
                  <p className="text-sm">{activity.event}</p>
                  <p className="text-xs text-muted-foreground">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Usage Chart */}
      <GlassCard>
        <h3 className="mb-4">Message Traffic (24h)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={usageData}>
              <XAxis dataKey="hour" stroke="#94A3B8" />
              <YAxis stroke="#94A3B8" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1A1F2E',
                  border: '1px solid rgba(59, 130, 246, 0.2)',
                  borderRadius: '0.5rem',
                }}
              />
              <Line type="monotone" dataKey="messages" stroke="#3B82F6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>
    </div>
  );
}
