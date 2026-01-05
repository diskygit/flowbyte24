import { useState, useEffect } from 'react';
import { GlassCard } from '../../components/GlassCard';
import { Check, X, Shield, Loader2, Send } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import { motion, AnimatePresence } from 'framer-motion';
import { useApi } from '../../services/api';
import { useNavigate } from 'react-router-dom';

export default function SubscriptionsPage() {
    const navigate = useNavigate();
    const { getUserPlan, getUsage, submitInquiry } = useApi();

    const [loading, setLoading] = useState(true);
    const [userPlan, setUserPlan] = useState<any>(null);
    const [usage, setUsage] = useState<any>(null);
    const [showContactModal, setShowContactModal] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        company: '',
        message: ''
    });
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [planData, usageData] = await Promise.all([
                    getUserPlan(),
                    getUsage('24h')
                ]);
                setUserPlan(planData);
                setUsage(usageData);
            } catch (err) {
                console.error('Failed to fetch subscription data:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();

        const interval = setInterval(async () => {
            try {
                const u = await getUsage('24h');
                setUsage(u);
            } catch (e) { }
        }, 10000);
        return () => clearInterval(interval);
    }, []);

    const handleManageBilling = () => {
        navigate('/dashboard/billing');
    };

    const handleInput = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await submitInquiry(formData);
            setSubmitted(true);
            setTimeout(() => {
                setShowContactModal(false);
                setSubmitted(false);
                setFormData({ name: '', email: '', phone: '', company: '', message: '' });
            }, 2000);
        } catch (err) {
            console.error('Submission failed:', err);
            alert('Failed to submit inquiry. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    // Helper to determine plan level for UI logic
    const PLAN_LEVELS: Record<string, number> = { 'basic': 1, 'pro': 2, 'premium': 3, 'enterprise': 4 };
    const activePlanName = userPlan?.activePlan?.toLowerCase() || 'free';
    const currentLevel = PLAN_LEVELS[activePlanName] || 0;

    // Derived Data
    const daysRemaining = userPlan?.current_period_end
        ? Math.ceil((new Date(userPlan.current_period_end).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
        : 30; // Default to 30 days for monthly subscription

    let expiryDisplay = 'Not Set';
    if (userPlan?.current_period_end) {
        expiryDisplay = new Date(userPlan.current_period_end).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } else if (userPlan?.status === 'inactive' || userPlan?.status === 'canceled') {
        expiryDisplay = 'Expired';
    } else if (userPlan?.status === 'active' || userPlan?.status === 'trial') {
        // Calculate 30 days from now for monthly subscription
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + 30);
        expiryDisplay = expiryDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }

    const accessMatrix = [
        { name: 'NSE', level: 1, hasEquity: true, hasFO: true, hasLive: true },
        { name: 'BSE', level: 2, hasEquity: true, hasFO: true, hasLive: true },
        { name: 'MCX', level: 3, hasEquity: false, hasFO: true, hasLive: true },
    ];

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
                <Loader2 className="w-12 h-12 text-primary animate-spin" />
                <p className="text-muted-foreground font-bold tracking-widest uppercase text-xs">Loading Subscription Details...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 relative">
            <div>
                <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">Subscriptions</h1>
                <p className="text-muted-foreground mt-1 text-sm">Manage your subscription and access</p>
            </div>

            {/* Current Plan Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <GlassCard glow className="p-8 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-32 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all duration-700" />

                    <div className="relative z-10">
                        <div className="flex items-start justify-between mb-8">
                            <div className="flex gap-4">
                                <div className="p-4 bg-primary text-primary-foreground rounded-2xl shadow-lg shadow-primary/20">
                                    <Shield className="w-8 h-8" />
                                </div>
                                <div>
                                    <h2 className="text-3xl font-bold text-foreground mb-2 capitalize">{userPlan?.activePlan} Plan</h2>
                                    <StatusBadge status={userPlan?.status === 'active' || userPlan?.status === 'trial' ? 'live' : 'down'} label={userPlan?.status || 'Inactive'} />
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-muted-foreground mb-1">Expires on</p>
                                <p className="text-xl text-foreground font-mono">{expiryDisplay}</p>
                            </div>
                        </div>

                        {userPlan?.current_period_end && (
                            <div className="flex items-center gap-4 mb-8">
                                <div className="flex-1 bg-secondary rounded-full h-2 overflow-hidden">
                                    <div
                                        className="bg-primary h-2 rounded-full shadow-[0_0_10px_rgba(var(--primary-rgb),0.3)]"
                                        style={{ width: `${Math.min(100, Math.max(5, (daysRemaining / 30) * 100))}%` }}
                                    />
                                </div>
                                <span className="text-sm text-muted-foreground font-medium">{daysRemaining} days remaining</span>
                            </div>
                        )}
                        {!userPlan?.current_period_end && (
                            <div className="mb-8 pt-4 border-t border-border/50">
                                <p className="text-sm text-muted-foreground">Standard billing cycle or permanent access.</p>
                            </div>
                        )}

                        <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-xl border border-border">
                            <div className="flex items-center gap-3">
                                <div className={`w-5 h-5 rounded border flex items-center justify-center bg-primary border-primary`}>
                                    <Check className="w-3 h-3 text-white" />
                                </div>
                                <span className="text-sm text-foreground">Auto-renew enabled</span>
                            </div>
                            <button
                                onClick={handleManageBilling}
                                className="px-4 py-2 text-sm rounded-lg bg-secondary hover:bg-secondary/80 text-foreground transition-colors border border-border"
                            >
                                Manage Billing
                            </button>
                        </div>
                    </div>
                </GlassCard>
            </motion.div>

            {/* Access Matrix */}
            <GlassCard className="p-0 overflow-hidden">
                <div className="p-6 border-b border-border">
                    <h3 className="font-semibold text-foreground">Access Capabilities</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-secondary/20 border-b border-border">
                                <th className="text-left py-4 px-6 text-xs text-muted-foreground uppercase tracking-widest font-medium">Exchange</th>
                                <th className="text-center py-4 px-6 text-xs text-muted-foreground uppercase tracking-widest font-medium">Equity</th>
                                <th className="text-center py-4 px-6 text-xs text-muted-foreground uppercase tracking-widest font-medium">F&O</th>
                                <th className="text-center py-4 px-6 text-xs text-muted-foreground uppercase tracking-widest font-medium">Live Stream</th>
                            </tr>
                        </thead>
                        <tbody>
                            {accessMatrix.map((row) => {
                                const allowed = currentLevel >= row.level;
                                return (
                                    <tr key={row.name} className="border-b border-border last:border-0 hover:bg-secondary/20 transition-colors">
                                        <td className="py-4 px-6 text-foreground font-medium">{row.name}</td>
                                        {/* Equity */}
                                        <td className="text-center py-4 px-6">
                                            {allowed && row.hasEquity ? (
                                                <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto border border-emerald-500/20">
                                                    <Check className="w-4 h-4 text-emerald-500" />
                                                </div>
                                            ) : (
                                                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center mx-auto border border-border relative">
                                                    <X className="w-4 h-4 text-muted-foreground" />
                                                </div>
                                            )}
                                        </td>
                                        {/* F&O */}
                                        <td className="text-center py-4 px-6">
                                            {allowed && row.hasFO ? (
                                                <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto border border-emerald-500/20">
                                                    <Check className="w-4 h-4 text-emerald-500" />
                                                </div>
                                            ) : (
                                                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center mx-auto border border-border relative">
                                                    <X className="w-4 h-4 text-muted-foreground" />
                                                </div>
                                            )}
                                        </td>
                                        {/* Live Stream */}
                                        <td className="text-center py-4 px-6">
                                            {allowed && row.hasLive ? (
                                                <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto border border-emerald-500/20">
                                                    <Check className="w-4 h-4 text-emerald-500" />
                                                </div>
                                            ) : (
                                                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center mx-auto border border-border relative">
                                                    <X className="w-4 h-4 text-muted-foreground" />
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </GlassCard>

            {/* Usage Limits */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    {
                        label: 'Messages/sec',
                        used: Math.round(usage?.hourlyLoad?.[new Date().getHours()]?.load / 60) || 0,
                        limit: 100
                    },
                    {
                        label: 'Daily Data Points',
                        used: (usage?.messagesToday / 1000000).toFixed(2),
                        limit: 10,
                        unit: 'M'
                    },
                    {
                        label: 'Peak Concurrency',
                        used: 1,
                        limit: currentLevel >= 3 ? 100 : (currentLevel >= 2 ? 10 : 1)
                    },
                ].map((metric) => (
                    <GlassCard key={metric.label} className="p-6">
                        <p className="text-sm text-muted-foreground mb-2">{metric.label}</p>
                        <div className="flex items-end gap-2 mb-4">
                            <span className="text-4xl font-bold text-foreground">{metric.used}{metric.unit || ''}</span>
                            <span className="text-muted-foreground mb-1.5 text-sm">/ {metric.limit}{metric.unit || ''}</span>
                        </div>
                        <div className="w-full bg-secondary rounded-full h-1.5 overflow-hidden">
                            <div
                                className={`h-full rounded-full bg-primary shadow-[0_0_10px_rgba(var(--primary-rgb),0.3)]`}
                                style={{ width: `${Math.min(100, (Number(metric.used) / metric.limit) * 100)}%` }}
                            />
                        </div>
                    </GlassCard>
                ))}
            </div>

            {/* Upgrade Callout */}
            <GlassCard className="p-8 border-primary/30 bg-primary/5">
                <div className="text-center">
                    <h3 className="text-xl font-bold text-foreground mb-2">Need Higher Limits?</h3>
                    <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                        Upgrade to Enterprise for custom message limits, dedicated support channel, and on-premise deployment options.
                    </p>
                    <button
                        onClick={() => setShowContactModal(true)}
                        className="px-8 py-3 rounded-lg bg-primary text-white font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all transform hover:-translate-y-0.5"
                    >
                        Contact Enterprise Sales
                    </button>
                    <p className="mt-4 text-xs text-muted-foreground">
                        Or contact us directly at <a href="mailto:sales@flowbyte.com" className="text-primary hover:underline">sales@flowbyte.com</a>
                    </p>
                </div>
            </GlassCard>

            {/* Contact Form Modal */}
            <AnimatePresence>
                {showContactModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
                        onClick={() => setShowContactModal(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0, y: 10 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 10 }}
                            className="bg-card border border-border rounded-xl shadow-2xl max-w-lg w-full overflow-hidden"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="p-8">
                                <div className="flex justify-between items-start mb-6">
                                    <div>
                                        <h2 className="text-2xl font-bold text-foreground mb-1">Contact Sales</h2>
                                        <p className="text-muted-foreground text-sm">Tell us about your institutional requirements.</p>
                                    </div>
                                    <button onClick={() => setShowContactModal(false)} className="p-1 hover:bg-secondary rounded text-muted-foreground">
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                {submitted ? (
                                    <div className="py-12 flex flex-col items-center text-center animate-in fade-in zoom-in">
                                        <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mb-4">
                                            <Check className="w-8 h-8 text-emerald-500" />
                                        </div>
                                        <h3 className="text-xl font-bold text-foreground mb-2">Request Received!</h3>
                                        <p className="text-muted-foreground text-sm max-w-xs">Our team will review your requirements and reach out within 24 hours.</p>
                                    </div>
                                ) : (
                                    <form onSubmit={handleSubmit} className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-1">
                                                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Full Name</label>
                                                <input required name="name" value={formData.name} onChange={handleInput} className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2 text-sm focus:ring-1 focus:ring-primary outline-none text-foreground" placeholder="John Doe" />
                                            </div>
                                            <div className="space-y-1">
                                                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Company</label>
                                                <input required name="company" value={formData.company} onChange={handleInput} className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2 text-sm focus:ring-1 focus:ring-primary outline-none text-foreground" placeholder="Acme Inc." />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-1">
                                                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Work Email</label>
                                                <input required type="email" name="email" value={formData.email} onChange={handleInput} className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2 text-sm focus:ring-1 focus:ring-primary outline-none text-foreground" placeholder="john@company.com" />
                                            </div>
                                            <div className="space-y-1">
                                                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Phone</label>
                                                <input required name="phone" value={formData.phone} onChange={handleInput} className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2 text-sm focus:ring-1 focus:ring-primary outline-none text-foreground" placeholder="+1 (555) 000-0000" />
                                            </div>
                                        </div>

                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Message</label>
                                            <textarea required name="message" value={formData.message} onChange={handleInput} rows={3} className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2 text-sm focus:ring-1 focus:ring-primary outline-none text-foreground resize-none" placeholder="We need roughly 500 msg/sec and colocation support..." />
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={submitting}
                                            className="w-full py-3 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-all flex items-center justify-center gap-2 mt-2"
                                        >
                                            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                                            {submitting ? 'Sending Request...' : 'Submit Inquiry'}
                                        </button>
                                    </form>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
