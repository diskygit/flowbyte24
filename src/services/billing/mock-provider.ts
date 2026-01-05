import { PaymentProvider, CheckoutSession } from './types';
import { supabase } from '../../lib/db';

export class MockPaymentProvider implements PaymentProvider {
    name = 'MockProvider';

    async createCheckoutSession(userId: string, planId: string): Promise<CheckoutSession> {
        console.log(`[MockBilling] Creating checkout session for User: ${userId}, Plan: ${planId}`);
        // In a real app, this would call Stripe/Razorpay API
        // Here we return a local URL that the frontend can redirect to
        const sessionId = `sess_${Math.random().toString(36).substring(7)}`;

        // This URL should be handled by the frontend or a specific API endpoint that renders a "Confirm Payment" page
        // For simplicity, we'll point to a frontend route (that we need to build or mock)
        return {
            url: `http://localhost:5173/dashboard/billing/confirm?session_id=${sessionId}&plan=${planId}`,
            sessionId
        };
    }

    async handleWebhook(payload: any): Promise<{ userId: string; planId: string; status: 'active' | 'expired' } | null> {
        // This simulates receiving a webhook from the provider
        console.log(`[MockBilling] Webhook received:`, payload);

        if (payload.event === 'payment_success') {
            return {
                userId: payload.userId,
                planId: payload.planId,
                status: 'active'
            };
        }
        return null;
    }

    // Helper to manually trigger "success" (used by the /confirm page)
    async confirmPayment(userId: string, planId: string) {
        console.log(`[MockBilling] Confirming payment for ${userId}`);
        const { error } = await supabase
            .from('subscriptions')
            .upsert({
                user_id: userId,
                plan_id: planId,
                status: 'active',
                current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // +30 days
                updated_at: new Date().toISOString()
            });

        if (error) {
            console.error('[MockBilling] Failed to update DB:', error);
            throw error;
        }
        return true;
    }
}
