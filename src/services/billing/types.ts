export interface CheckoutSession {
    url: string;
    sessionId: string;
}

export interface PaymentProvider {
    name: string;
    createCheckoutSession(userId: string, planId: string): Promise<CheckoutSession>;
    handleWebhook(payload: any): Promise<{ userId: string; planId: string; status: 'active' | 'expired' } | null>;
}
