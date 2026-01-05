
import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import { GlassCard } from '../../components/GlassCard';
import { useApi } from '../../services/api';

export default function ConfirmPaymentPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const plan = searchParams.get('plan');
    const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing');
    const { fetch: authenticatedFetch } = useApi();

    useEffect(() => {
        if (!plan) {
            setStatus('error');
            return;
        }

        const processPayment = async () => {
            try {
                // 1. Simulate Delay
                await new Promise(resolve => setTimeout(resolve, 2000));

                // 2. Call Mock API
                await authenticatedFetch('/api/billing/confirm-mock', {
                    method: 'POST',
                    body: JSON.stringify({ planId: plan }) // e.g. 'premium'
                });

                setStatus('success');

                // 3. Redirect back after success
                setTimeout(() => {
                    navigate('/dashboard/billing');
                }, 2000);

            } catch (err) {
                console.error('Payment failed:', err);
                setStatus('error');
            }
        };

        processPayment();
    }, [plan, navigate, authenticatedFetch]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
            <GlassCard className="max-w-md w-full p-8 text-center relative overflow-hidden">
                {status === 'processing' && (
                    <div className="space-y-6">
                        <div className="relative mx-auto w-16 h-16">
                            <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
                            <Loader2 className="w-16 h-16 text-primary animate-spin relative z-10" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-foreground">Processing Payment</h2>
                            <p className="text-muted-foreground mt-2">Connecting to Secure Gateway...</p>
                        </div>
                    </div>
                )}

                {status === 'success' && (
                    <div className="space-y-6">
                        <div className="mx-auto w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center border border-emerald-500/20">
                            <CheckCircle className="w-8 h-8 text-emerald-500" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-foreground">Payment Successful!</h2>
                            <p className="text-muted-foreground mt-2">Upgrading your plan to <span className="font-bold text-foreground capitalize">{plan}</span>...</p>
                        </div>
                    </div>
                )}

                {status === 'error' && (
                    <div className="space-y-6">
                        <div className="mx-auto w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center border border-red-500/20">
                            <AlertCircle className="w-8 h-8 text-red-500" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-foreground">Transaction Failed</h2>
                            <p className="text-muted-foreground mt-2">Please try again or contact support.</p>
                        </div>
                        <button
                            onClick={() => navigate('/dashboard/billing')}
                            className="bg-secondary px-6 py-2 rounded-lg font-bold text-sm">
                            Return to Billing
                        </button>
                    </div>
                )}
            </GlassCard>
        </div>
    );
}
