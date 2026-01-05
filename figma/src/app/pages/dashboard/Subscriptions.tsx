import { GlassCard } from '../../components/GlassCard';
import { Check, X } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';

export function Subscriptions() {
  const currentPlan = {
    name: 'Pro',
    status: 'Active',
    expiryDate: 'Jan 22, 2026',
    autoRenew: true,
  };

  const accessMatrix = [
    { exchange: 'Exchange 1', equity: true, fo: true, live: true },
    { exchange: 'Exchange 2', equity: true, fo: true, live: true },
    { exchange: 'Exchange 3', equity: false, fo: false, live: false },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1>Subscriptions</h1>
        <p className="text-muted-foreground">Manage your subscription and access</p>
      </div>

      {/* Current Plan Card */}
      <GlassCard glow>
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-3xl mb-2">{currentPlan.name} Plan</h2>
            <StatusBadge status="live" label={currentPlan.status} />
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Expires</p>
            <p className="text-xl">{currentPlan.expiryDate}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 bg-primary/20 rounded-full h-2">
            <div className="bg-primary h-2 rounded-full" style={{ width: '15%' }} />
          </div>
          <span className="text-sm text-muted-foreground">365 days remaining</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <input type="checkbox" checked={currentPlan.autoRenew} readOnly className="w-4 h-4" />
            <span className="text-sm">Auto-renew enabled</span>
          </div>
          <button className="px-4 py-2 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80">
            Manage Billing
          </button>
        </div>
      </GlassCard>

      {/* Access Matrix */}
      <GlassCard>
        <h3 className="mb-4">Access Matrix</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4">Exchange</th>
                <th className="text-center py-3 px-4">Equity</th>
                <th className="text-center py-3 px-4">F&O</th>
                <th className="text-center py-3 px-4">Live</th>
              </tr>
            </thead>
            <tbody>
              {accessMatrix.map((row) => (
                <tr key={row.exchange} className="border-b border-border/50">
                  <td className="py-3 px-4">{row.exchange}</td>
                  <td className="text-center py-3 px-4">
                    {row.equity ? (
                      <Check className="w-5 h-5 text-green-400 mx-auto" />
                    ) : (
                      <X className="w-5 h-5 text-muted-foreground mx-auto" />
                    )}
                  </td>
                  <td className="text-center py-3 px-4">
                    {row.fo ? (
                      <Check className="w-5 h-5 text-green-400 mx-auto" />
                    ) : (
                      <X className="w-5 h-5 text-muted-foreground mx-auto" />
                    )}
                  </td>
                  <td className="text-center py-3 px-4">
                    {row.live ? (
                      <Check className="w-5 h-5 text-green-400 mx-auto" />
                    ) : (
                      <X className="w-5 h-5 text-muted-foreground mx-auto" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Usage Limits */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Messages/sec', used: 45, limit: 100 },
          { label: 'Daily Usage', used: 1.2, limit: 10, unit: 'M' },
          { label: 'Peak Usage', used: 78, limit: 100 },
        ].map((metric) => (
          <GlassCard key={metric.label}>
            <p className="text-sm text-muted-foreground mb-2">{metric.label}</p>
            <div className="flex items-end gap-2 mb-3">
              <span className="text-3xl font-bold">{metric.used}{metric.unit || ''}</span>
              <span className="text-muted-foreground mb-1">/ {metric.limit}{metric.unit || ''}</span>
            </div>
            <div className="w-full bg-secondary rounded-full h-2">
              <div
                className={`h-2 rounded-full ${
                  (metric.used / metric.limit) * 100 > 80 ? 'bg-destructive' : 'bg-primary'
                }`}
                style={{ width: `${(metric.used / metric.limit) * 100}%` }}
              />
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Upgrade Section */}
      <GlassCard>
        <div className="text-center py-8">
          <h3 className="mb-2">Need Higher Limits?</h3>
          <p className="text-muted-foreground mb-6">
            Upgrade to Enterprise for custom limits and dedicated support
          </p>
          <button className="px-8 py-3 rounded-lg bg-gradient-to-r from-primary to-accent text-white shadow-[0_0_30px_rgba(59,130,246,0.3)]">
            Contact Sales
          </button>
        </div>
      </GlassCard>
    </div>
  );
}
