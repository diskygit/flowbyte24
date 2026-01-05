import { GlassCard } from '../../components/GlassCard';
import { Download, CreditCard } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';

export function Billing() {
  const invoices = [
    { id: 'INV-001', date: 'Dec 1, 2024', amount: 499, status: 'paid' as const },
    { id: 'INV-002', date: 'Nov 1, 2024', amount: 499, status: 'paid' as const },
    { id: 'INV-003', date: 'Oct 1, 2024', amount: 499, status: 'paid' as const },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1>Billing</h1>
        <p className="text-muted-foreground">Manage your billing and invoices</p>
      </div>

      {/* Current Plan */}
      <GlassCard glow>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl mb-2">Pro Plan</h2>
            <p className="text-muted-foreground">$499/month</p>
          </div>
          <StatusBadge status="live" label="Active" />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-border">
            <span>Next billing date</span>
            <span className="font-mono">Jan 1, 2026</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <input type="checkbox" checked readOnly className="w-4 h-4" />
              <span>Auto-renew enabled</span>
            </div>
            <button className="px-4 py-2 rounded-lg bg-secondary hover:bg-secondary/80">
              Change Plan
            </button>
          </div>
        </div>
      </GlassCard>

      {/* Payment Method */}
      <GlassCard>
        <h3 className="mb-4">Payment Method</h3>
        <div className="flex items-center gap-4 p-4 rounded-lg bg-secondary">
          <CreditCard className="w-8 h-8 text-primary" />
          <div className="flex-1">
            <p className="font-medium">Visa ending in 4242</p>
            <p className="text-sm text-muted-foreground">Expires 12/2026</p>
          </div>
          <button className="px-4 py-2 rounded-lg bg-background hover:bg-background/80">
            Update
          </button>
        </div>
      </GlassCard>

      {/* Invoices */}
      <GlassCard>
        <h3 className="mb-4">Invoice History</h3>
        <div className="space-y-3">
          {invoices.map((invoice) => (
            <div
              key={invoice.id}
              className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-secondary/30 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div>
                  <p className="font-medium">{invoice.id}</p>
                  <p className="text-sm text-muted-foreground">{invoice.date}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-mono text-xl">${invoice.amount}</span>
                <StatusBadge status="live" label="Paid" />
                <button className="p-2 rounded-lg hover:bg-secondary">
                  <Download className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
