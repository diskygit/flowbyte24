import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '../../components/GlassCard';
import { CreditCard, Check, Zap, Loader2 } from 'lucide-react';
import { useApi } from '../../services/api';

export default function BillingPage() {
    const [plans, setPlans] = useState<any[]>([]);
    const [userPlan, setUserPlan] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [upgrading, setUpgrading] = useState<string | null>(null);
    const { getPlans, getUserPlan, upgradeSubscription } = useApi();

    const fetchBillingData = async () => {
        try {
            const [plansData, userData] = await Promise.all([
                getPlans(),
                getUserPlan()
            ]);
            setPlans(plansData);
            setUserPlan(userData);
        } catch (err) {
            console.error('Failed to fetch billing data:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBillingData();
    }, []);

    const handleUpgrade = async (plan: any) => {
        if (plan.name.toLowerCase() === userPlan?.activePlan?.toLowerCase()) return;

        if (confirm(`Are you sure you want to switch to the ${plan.name} plan?`)) {
            setUpgrading(plan.id);
            try {
                await upgradeSubscription(plan.id, plan.name);
                await fetchBillingData(); // Refresh to show new active plan
                alert(`Successfully upgraded to ${plan.name}!`);
            } catch (err) {
                console.error('Upgrade failed:', err);
                alert('Failed to upgrade plan.');
            } finally {
                setUpgrading(null);
            }
        }
    };

    // Get current plan details
    const currentPlanData = plans.find(p => p.name.toLowerCase() === userPlan?.activePlan?.toLowerCase());

    // Determine billing cycle based on plan
    const getBillingCycle = () => {
        const planName = userPlan?.activePlan?.toLowerCase();
        if (!planName || planName === 'free') return 'No Active Subscription';
        return 'Monthly Subscription';
    };

    // Get enabled exchanges based on plan
    const getEnabledExchanges = () => {
        if (currentPlanData?.allowed_exchanges) {
            return currentPlanData.allowed_exchanges.join(', ');
        }
        const planName = userPlan?.activePlan?.toLowerCase();
        switch (planName) {
            case 'basic': return 'NSE';
            case 'pro': return 'NSE, BSE';
            case 'premium': return 'NSE, BSE, MCX';
            default: return 'None';
        }
    };

    // Plan metadata to match landing page
    const planMetadata: Record<string, { description: string, features: string[] }> = {
        basic: {
            description: 'NSE Market Access. perfect for beginners.',
            features: ['NSE Equity & F&O', 'Market Depth: 5', 'Real-time WebSocket', 'Community Support']
        },
        pro: {
            description: 'NSE + BSE Access. For active traders.',
            features: ['NSE + BSE (All Segments)', 'Market Depth: 5', 'Real-time WebSocket', 'Community Support']
        },
        premium: {
            description: 'All Exchanges (NSE + BSE + MCX). Institutional Grade.',
            features: ['NSE + BSE + MCX F&O', 'Market Depth: 5', 'Real-time WebSocket', 'Community Support']
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-xl border border-primary/20">
                    <CreditCard className="w-6 h-6 text-primary" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">Billing & Subscription</h1>
                    <p className="text-muted-foreground mt-1 text-sm">Manage your enterprise data plan and invoices</p>
                </div>
            </div>

            {/* Active Plan */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <GlassCard className="p-8 border-primary/20 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-32 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-all duration-700 pointer-events-none" />

                    <div className="flex items-center justify-between mb-8 relative z-10">
                        <div className="flex items-center gap-5">
                            <div className="p-4 bg-primary text-primary-foreground rounded-2xl shadow-xl shadow-primary/20">
                                <Zap className="w-8 h-8 fill-current" />
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground uppercase tracking-[0.2em] font-black mb-1">Your Current Strategy</p>
                                <h2 className="text-4xl font-black text-foreground tracking-tighter capitalize">{userPlan?.activePlan || 'Standard Tier'}</h2>
                            </div>
                        </div>
                        <div className="px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-black uppercase tracking-widest">
                            Live Status
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-border relative z-10">
                        <div>
                            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-black mb-2">Billing Cycle</p>
                            <p className="text-foreground font-bold text-lg">{getBillingCycle()}</p>
                        </div>
                        <div>
                            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-black mb-2">Account Status</p>
                            <p className="text-emerald-500 font-bold text-lg">Good Standing</p>
                        </div>
                        <div>
                            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-black mb-2">Enabled Exchanges</p>
                            <p className="text-foreground font-bold text-lg">{getEnabledExchanges()}</p>
                        </div>
                    </div>
                </GlassCard>
            </motion.div>

            {/* Plans List */}
            <h2 className="text-xl font-black text-foreground mt-16 mb-8 uppercase tracking-widest">Available Upgrades</h2>
            {loading ? (
                <div className="flex flex-col items-center justify-center py-24 gap-6">
                    <div className="relative">
                        <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
                        <Loader2 className="w-12 h-12 text-primary animate-spin relative z-10" />
                    </div>
                    <p className="text-muted-foreground font-bold tracking-widest uppercase text-xs">Fetching Market Plans...</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {plans.map((plan, i) => {
                        const planNameLower = plan.name.toLowerCase();
                        const isActive = planNameLower === userPlan?.activePlan?.toLowerCase();
                        const isUpgrading = upgrading === plan.id;
                        const metadata = planMetadata[planNameLower] || { description: '', features: [] };

                        return (
                            <motion.div
                                key={plan.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                            >
                                <GlassCard className={`p-8 h-full flex flex-col ${isActive ? 'border-primary ring-1 ring-primary/20 shadow-xl shadow-primary/10' : 'border-border'}`}>
                                    <div className="mb-8">
                                        <h3 className="text-sm font-black text-primary uppercase tracking-[0.2em] mb-3">{plan.name}</h3>
                                        {metadata.description && <p className="text-muted-foreground text-xs font-medium mb-4">{metadata.description}</p>}
                                        <div className="flex items-baseline gap-1">
                                            <span className="text-5xl font-black text-foreground tracking-tighter">₹{plan.price}</span>
                                            <span className="text-muted-foreground text-sm font-bold uppercase tracking-widest ml-1">/mo</span>
                                        </div>
                                    </div>
                                    <ul className="space-y-4 mb-10 flex-1">
                                        {metadata.features.map((feature, idx) => (
                                            <li key={idx} className="flex items-center gap-3 text-muted-foreground text-sm font-medium">
                                                <div className="bg-emerald-500/10 rounded-full p-1 border border-emerald-500/20">
                                                    <Check className="w-3 h-3 text-emerald-500" />
                                                </div>
                                                {feature}
                                            </li>
                                        ))}
                                    </ul>
                                    <button
                                        onClick={() => handleUpgrade(plan)}
                                        disabled={isActive || isUpgrading}
                                        className={`w-full py-4 rounded-xl font-black tracking-widest uppercase text-xs transition-all flex justify-center items-center gap-2 ${isActive
                                            ? 'bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/30'
                                            : 'bg-secondary text-foreground hover:bg-secondary/80 border border-border'
                                            }`}>
                                        {isUpgrading && <Loader2 className="w-3 h-3 animate-spin" />}
                                        {isActive ? 'Active Subscription' : (isUpgrading ? 'Updating...' : 'Upgrade Plan')}
                                    </button>
                                </GlassCard>
                            </motion.div>
                        )
                    })}
                </div>
            )}
        </div>
    );
}
