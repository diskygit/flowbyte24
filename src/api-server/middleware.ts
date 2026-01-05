import { Request, Response, NextFunction } from 'express';
import { supabase } from '../lib/db';

export interface AuthRequest extends Request {
    user?: {
        id: string;
        email?: string;
    };
}

export const requireSupabaseAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
    console.log(`[Middleware] requireSupabaseAuth entry: ${req.method} ${req.url}`);
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        console.warn(`[Middleware] requireSupabaseAuth failed: Missing or invalid header`);
        return res.status(401).json({ error: 'Missing or invalid authorization header' });
    }

    const token = authHeader.split(' ')[1];
    console.log(`[Middleware] requireSupabaseAuth verifying token (len: ${token.length})`);

    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
        console.warn(`[Middleware] requireSupabaseAuth failed: ${error?.message || 'User not found'}`);
        return res.status(401).json({ error: 'Unauthorized: Invalid Supabase token' });
    }

    // Attach user to request
    req.user = { id: user.id, email: user.email };
    console.log(`[Middleware] requireSupabaseAuth success: user ${user.id}`);
    next();
};

import { checkSubscriptionStatus } from '../lib/db';

export const requireActiveSubscription = async (req: AuthRequest, res: Response, next: NextFunction) => {
    console.log(`[Middleware] requireActiveSubscription entry for user: ${req.user?.id}`);
    if (!req.user) {
        console.warn(`[Middleware] requireActiveSubscription failed: No user on request`);
        return res.status(401).json({ error: 'Unauthorized' });
    }

    const status = await checkSubscriptionStatus(req.user.id);
    console.log(`[Middleware] Subscription status check: ${JSON.stringify(status)}`);

    if (!status.valid) {
        console.warn(`[Middleware] requireActiveSubscription failed: ${status.reason}`);
        return res.status(403).json({
            error: 'Subscription Required',
            code: 'SUBSCRIPTION_EXPIRED',
            reason: status.reason
        });
    }
    console.log(`[Middleware] requireActiveSubscription success`);
    next();
};

export const requireAdmin = async (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !req.user.email) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    const adminEmails = (process.env.ADMIN_EMAILS || '').split(',').map(e => e.trim().toLowerCase());

    if (!adminEmails.includes(req.user.email.toLowerCase())) {
        console.warn(`[Security] Non-admin user ${req.user.email} attempted admin access.`);
        return res.status(403).json({ error: 'Admin access required' });
    }

    next();
};
