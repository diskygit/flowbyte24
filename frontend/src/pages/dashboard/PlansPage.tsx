import { Check } from 'lucide-react';
import { GlassCard } from '../../components/GlassCard';

export default function PlansPage() {
    const plans = [
        {
            name: 'Free',
            price: '$0',
            period: '/month',
            description: 'Perfect for testing and small experiments.',
            features: ['NSE Data Only', '10 API Calls/min', 'Daily Session Token', 'Community Support'],
            active: true,
            button: 'Current Plan'
        },
        {
            name: 'Pro',
            price: '$49',
            period: '/month',
            description: 'For professional traders and algos.',
            features: ['NSE, BSE & MCX', '1000 API Calls/min', 'WebSocket Priority', 'Email Support'],
            active: false,
            button: 'Upgrade to Pro'
        },
        {
            name: 'Institutional',
            price: '$199',
            period: '/month',
            description: 'Direct DMA connectivity with zero rate limits.',
            features: ['All Exchanges', 'Unlimited API Calls', 'Colocation Available', '24/7 Dedicated Support'],
            active: false,
            button: 'Contact Sales'
        }
    ];

    return (
        <div className="space-y-8">
            <div className="text-center max-w-2xl mx-auto">
                <h1 className="text-3xl font-bold tracking-tight">Subscription Plans</h1>
                <p className="text-muted-foreground mt-2">
                    Choose the infrastructure capacity that fits your trading volume.
                </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 pt-8">
                {plans.map((plan) => (
                    <GlassCard
                        key={plan.name}
                        className={`relative flex flex-col ${plan.name === 'Pro' ? 'border-primary/50 shadow-[0_0_30px_rgba(59,130,246,0.1)]' : ''}`}
                    >
                        {plan.name === 'Pro' && (
                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs px-3 py-1 rounded-full font-medium">
                                Recommended
                            </div>
                        )}

                        <div className="mb-6">
                            <h3 className="text-xl font-bold">{plan.name}</h3>
                            <p className="text-sm text-muted-foreground mt-1">{plan.description}</p>
                        </div>

                        <div className="mb-6">
                            <span className="text-4xl font-bold">{plan.price}</span>
                            <span className="text-muted-foreground">{plan.period}</span>
                        </div>

                        <ul className="space-y-3 mb-8 flex-1">
                            {plan.features.map((feature) => (
                                <li key={feature} className="flex items-start gap-3 text-sm">
                                    <Check className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                                    <span className="text-muted-foreground">{feature}</span>
                                </li>
                            ))}
                        </ul>

                        <button
                            className={`w-full py-2.5 rounded-lg font-medium transition-all ${plan.active
                                ? 'bg-secondary text-foreground cursor-default'
                                : plan.name === 'Institutional'
                                    ? 'bg-secondary hover:bg-secondary/80 text-foreground border border-border'
                                    : 'bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20'
                                }`}
                        >
                            {plan.button}
                        </button>
                    </GlassCard>
                ))}
            </div>
        </div>
    );
}
