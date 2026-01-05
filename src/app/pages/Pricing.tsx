import { Link } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { useState } from 'react';

export function Pricing() {
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');

  const plans = [
    {
      name: 'Starter',
      price: billingPeriod === 'monthly' ? 99 : 950,
      exchanges: 1,
      data: 'Equity',
      delay: '5 sec',
      rateLimit: '10 msg/sec',
      features: ['1 Exchange', 'Equity Data Only', '5 sec Delay', '10 msg/sec', 'Email Support'],
      highlight: false,
    },
    {
      name: 'Pro',
      price: billingPeriod === 'monthly' ? 499 : 4790,
      exchanges: 2,
      data: 'Equity + FO',
      delay: 'Live',
      rateLimit: '100 msg/sec',
      features: ['2 Exchanges', 'Equity + FO Data', 'Real-time', '100 msg/sec', 'Priority Support', 'WebSocket Access'],
      highlight: true,
    },
    {
      name: 'Enterprise',
      price: null,
      exchanges: 'All',
      data: 'All',
      delay: 'Live',
      rateLimit: 'Custom',
      features: ['All Exchanges', 'All Data Types', 'Real-time', 'Custom Limits', 'Dedicated Manager', '99.99% SLA', '24/7 Support'],
      highlight: false,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/50 backdrop-blur-sm bg-background/80">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            MarketData
          </Link>
          <Link to="/" className="text-foreground hover:text-primary transition-colors">
            Back to Home
          </Link>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4">Simple, Transparent Pricing</h1>
          <p className="text-xl text-muted-foreground mb-8">
            Choose the plan that fits your needs
          </p>

          {/* Toggle */}
          <div className="inline-flex items-center gap-4 p-1 rounded-lg bg-secondary border border-border">
            <button
              onClick={() => setBillingPeriod('monthly')}
              className={`px-6 py-2 rounded-lg transition-all ${
                billingPeriod === 'monthly'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingPeriod('yearly')}
              className={`px-6 py-2 rounded-lg transition-all ${
                billingPeriod === 'yearly'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground'
              }`}
            >
              Yearly
              <span className="ml-2 text-sm text-accent-foreground">(Save 20%)</span>
            </button>
          </div>
        </div>

        {/* Plan Cards */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {plans.map((plan) => (
            <GlassCard
              key={plan.name}
              glow={plan.highlight}
              className={`relative ${plan.highlight ? 'border-primary scale-105' : ''}`}
            >
              {plan.highlight && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-primary text-primary-foreground text-sm">
                  Most Popular
                </div>
              )}
              
              <div className="text-center mb-6">
                <h3 className="text-2xl mb-4">{plan.name}</h3>
                {plan.price ? (
                  <div>
                    <span className="text-4xl font-bold">${plan.price}</span>
                    <span className="text-muted-foreground">/{billingPeriod === 'monthly' ? 'mo' : 'yr'}</span>
                  </div>
                ) : (
                  <div className="text-4xl font-bold">Custom</div>
                )}
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                className={`w-full py-3 rounded-lg transition-all ${
                  plan.highlight
                    ? 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_20px_rgba(59,130,246,0.3)]'
                    : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                }`}
              >
                {plan.price ? 'Get Started' : 'Contact Sales'}
              </button>
            </GlassCard>
          ))}
        </div>

        {/* Comparison Table */}
        <GlassCard>
          <h2 className="text-2xl font-bold mb-6">Feature Comparison</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-4 px-4">Feature</th>
                  {plans.map((plan) => (
                    <th key={plan.name} className="text-center py-4 px-4">{plan.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  ['Exchanges', '1', '2', 'All'],
                  ['Data Types', 'Equity', 'Equity + FO', 'All'],
                  ['Latency', '5 sec delay', 'Real-time', 'Real-time'],
                  ['Rate Limit', '10/sec', '100/sec', 'Custom'],
                  ['WebSocket', false, true, true],
                  ['SLA', false, false, '99.99%'],
                ].map((row) => (
                  <tr key={row[0] as string} className="border-b border-border/50">
                    <td className="py-4 px-4 text-foreground">{row[0]}</td>
                    {row.slice(1).map((cell, idx) => (
                      <td key={idx} className="text-center py-4 px-4">
                        {typeof cell === 'boolean' ? (
                          cell ? (
                            <Check className="w-5 h-5 text-green-400 mx-auto" />
                          ) : (
                            <X className="w-5 h-5 text-muted-foreground mx-auto" />
                          )
                        ) : (
                          <span className="text-muted-foreground">{cell}</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
