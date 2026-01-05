import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import {
    validateApiKey,
    createApiKey,
    listApiKeys,
    supabase,
    logActivity,
    getLogs,
    getUsageStats,
    getPlanForUser,
    getNotificationSettings,
    updateNotificationSettings,
    checkAndNotify,
    getNotifications,
    markNotificationsAsRead,
    getAllUsers,
    adminUpdateSubscription,
    getAllLogs,
    generateMonthlyReports
} from '../lib/db';
import { requireSupabaseAuth, requireActiveSubscription, AuthRequest, requireAdmin } from './middleware';

// Import system info from state manager (no circular dependency)
import { getSystemInfo, state, incrementUserMetric } from '../manager/state';
import { initTrialSubscription } from '../lib/db';
import { MockPaymentProvider } from '../services/billing/mock-provider';

const paymentProvider = new MockPaymentProvider();

const app = express();
app.use(cors());

// Raw request logger
// app.use((req, _res, next) => {
//     console.log(`[Raw Request] ${req.method} ${req.url} - Headers: ${JSON.stringify(req.headers)}`);
//     next();
// });

app.use(express.json());

// JSON error handler
app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'status' in err && err.status === 400 && 'body' in err) {
        console.error('[JSON Parse Error]:', err.message);
        return res.status(400).json({ error: 'Invalid JSON body', details: err.message });
    }
    next(err);
});

// Request logger
app.use((req, _res, next) => {
    console.log(`[Request] ${req.method} ${req.url}`);
    next();
});

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-daily-token-key-change-me';
const PORT = process.env.PORT || 8080;

// 1. Dashboard Stats
app.get('/api/stats', requireSupabaseAuth, async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.id;
        const system = getSystemInfo();
        const planData = await getPlanForUser(userId);
        const keys = await listApiKeys(userId);

        const adminEmails = (process.env.ADMIN_EMAILS || '').split(',').map(e => e.trim().toLowerCase());
        const isAdmin = req.user?.email ? adminEmails.includes(req.user.email.toLowerCase()) : false;

        res.json({
            activePlan: planData?.plans?.name || 'Free',
            status: planData?.status || 'inactive',
            apiKeysCount: keys.length,
            connectedClients: system.clients,
            dataUsage24h: system.totalTicks > 1000 ? `${(system.totalTicks / 1000).toFixed(1)}K` : system.totalTicks.toString(),
            isAdmin
        });
    } catch (err) {
        console.error('Error fetching stats:', err);
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});

// 2. List API Keys
app.get('/api/keys', requireSupabaseAuth, async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.id;
        const keys = await listApiKeys(userId);
        res.json(keys);
    } catch (err) {
        console.error('Error listing keys:', err);
        res.status(500).json({ error: 'Failed to list API keys' });
    }
});

// 2.5 Auth Initialization (Called after Signup)
app.post('/api/auth/init', requireSupabaseAuth, async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.id;
        console.log(`[Auth] Initializing trial for user: ${userId} (${req.user?.email})`);

        // 1. Initialize trial subscription if not exists
        const sub = await initTrialSubscription(userId);

        // 2. Ensure user_settings exists
        const { error: settingsError } = await supabase
            .from('user_settings')
            .upsert({ user_id: userId }, { onConflict: 'user_id' });

        if (settingsError) {
            console.error('[Auth Init] Failed to init settings:', settingsError);
            // Non-critical, continue
        }

        res.json({ status: 'ok', subscription: sub });
    } catch (err: any) {
        console.error('[Auth Init] Error:', err);
        res.status(500).json({ error: 'Failed to initialize account', details: err.message });
    }
});

// 2.6 Billing - Create Checkout
app.post('/api/billing/checkout', requireSupabaseAuth, async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.id;
        const { planId } = req.body;

        const session = await paymentProvider.createCheckoutSession(userId, planId || 'pro');
        res.json(session);
    } catch (err) {
        console.error('Checkout error:', err);
        res.status(500).json({ error: 'Failed to create checkout session' });
    }
});

// 2.7 Billing - Confirm (Mock Only)
app.post('/api/billing/confirm-mock', requireSupabaseAuth, async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.id; // In real webhook, we wouldn't use auth middleware this way, but use signature verification
        const { planId } = req.body;

        await paymentProvider.confirmPayment(userId, planId || 'pro');
        res.json({ status: 'active' });
    } catch (err) {
        console.error('Payment confirm error:', err);
        res.status(500).json({ error: 'Failed to confirm payment' });
    }
});

// 3. Generate New API Key
app.post('/api/keys', requireSupabaseAuth, requireActiveSubscription, async (req: AuthRequest, res: Response) => {
    console.log(`[API] POST /api/keys handler entered`);
    try {
        const userId = req.user!.id;
        const { label } = req.body;
        console.log(`[Key Creation] Creating key for User: ${userId}, Label: ${label}`);

        const newKey = await createApiKey(userId, label || 'Default Key');
        console.log(`[Key Creation] Success! Key ID: ${newKey.key_id}`);

        await logActivity(userId, 'api_key', `Created new API key: ${label || 'Default Key'}`, { key_id: newKey.key_id }, req.ip);
        res.json(newKey);
    } catch (err: any) {
        console.error('[Key Creation] Error:', err);
        res.status(500).json({ error: 'Failed to create API Key', details: err.message });
    }
});

// 4. Delete API Key
app.delete('/api/keys/:id', requireSupabaseAuth, async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.id;
        const keyId = req.params.id;

        const { error } = await supabase
            .from('api_keys')
            .delete()
            .eq('id', keyId)
            .eq('user_id', userId);

        if (error) throw error;
        await logActivity(userId, 'api_key', `Deleted API key`, { key_id: keyId }, req.ip);
        res.status(204).send();
    } catch (err) {
        console.error('Error deleting key:', err);
        res.status(500).json({ error: 'Failed to delete API key' });
    }
});

// 5. Activity Logs
app.get('/api/logs', requireSupabaseAuth, async (req: AuthRequest, res: Response) => {
    try {
        const logs = await getLogs(req.user!.id);
        res.json(logs);
    } catch (err) {
        console.error('Error fetching logs:', err);
        res.status(500).json({ error: 'Failed to fetch logs' });
    }
});

// 6. Notifications
app.get('/api/notifications', requireSupabaseAuth, async (req: AuthRequest, res: Response) => {
    try {
        const notifications = await getNotifications(req.user!.id);
        res.json(notifications);
    } catch (err) {
        console.error('Error fetching notifications:', err);
        res.status(500).json({ error: 'Failed to fetch notifications' });
    }
});

// --- ADMIN ENDPOINTS ---
app.get('/api/admin/system', requireSupabaseAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
        const system = getSystemInfo();
        res.json({
            ...system,
            uptime: Math.floor(process.uptime()),
            memory: process.memoryUsage(),
            activeSource: state.activeSource,
            metricsFlushing: state.userMetrics.size
        });
    } catch (err) {
        res.status(500).json({ error: 'Failed' });
    }
});

app.get('/api/admin/users', requireSupabaseAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
        const users = await getAllUsers();
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: 'Failed' });
    }
});

app.post('/api/admin/users/:id/subscription', requireSupabaseAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
        const { plan, status } = req.body;
        const userId = req.params.id;
        console.log(`[Admin] Update Subscription Request - User: ${userId}, Plan: ${plan}, Status: ${status}`);

        await adminUpdateSubscription(userId, plan, status);

        console.log(`[Admin] Update Subscription Success - User: ${userId}`);
        res.json({ status: 'ok' });
    } catch (err: any) {
        console.error(`[Admin] Update Subscription FAILED - User: ${req.params.id}:`, err);
        res.status(500).json({ error: 'Failed to update subscription', details: err.message });
    }
});

app.get('/api/admin/all-logs', requireSupabaseAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
        const logs = await getAllLogs();
        res.json(logs);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch global logs' });
    }
});

app.post('/api/admin/trigger-reports', requireSupabaseAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
        console.log('[Admin] Manual Monthly Report Triggered');
        await generateMonthlyReports();
        res.json({ status: 'ok', message: 'Monthly reports initiated' });
    } catch (err) {
        res.status(500).json({ error: 'Failed' });
    }
});

app.post('/api/notifications/read', requireSupabaseAuth, async (req: AuthRequest, res: Response) => {
    try {
        await markNotificationsAsRead(req.user!.id);
        res.json({ status: 'ok' });
    } catch (err) {
        console.error('Error marking notifications read:', err);
        res.status(500).json({ error: 'Failed' });
    }
});

// 7. Usage Stats
app.get('/api/usage', requireSupabaseAuth, async (req: AuthRequest, res: Response) => {
    try {
        const usage = await getUsageStats(req.user!.id);
        res.json(usage);
    } catch (err) {
        console.error('Error fetching usage:', err);
        res.status(500).json({ error: 'Failed to fetch usage stats' });
    }
});

// 7. Plans
app.get('/api/plans', async (_req, res: Response) => {
    try {
        const { data, error } = await supabase.from('plans').select('*');
        if (error) throw error;

        // Inject Landing Page prices
        const pricedData = data?.map(plan => {
            let price = plan.price;
            switch (plan.name?.toLowerCase()) {
                case 'basic': price = 499; break;
                case 'pro': price = 899; break;
                case 'premium': price = 1499; break;
            }
            return { ...plan, price };
        });

        res.json(pricedData);
    } catch (err) {
        console.error('Error fetching plans:', err);
        res.status(500).json({ error: 'Failed to fetch plans' });
    }
});

// 7.1 Upgrade Subscription
app.post('/api/subscription/upgrade', requireSupabaseAuth, async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.id;
        const { planId, planName } = req.body;
        console.log(`[Subscription] Upgrade Request - User: ${userId}, Plan: ${planName} (${planId})`);

        // Force update user subscription
        await adminUpdateSubscription(userId, planName.toLowerCase(), 'active');

        res.json({ status: 'ok', message: `Upgraded to ${planName}` });
    } catch (err) {
        console.error('Error upgrading subscription:', err);
        res.status(500).json({ error: 'Failed to upgrade subscription' });
    }
});

// 8. Notification Settings
app.get('/api/settings/notifications', requireSupabaseAuth, async (req: AuthRequest, res: Response) => {
    try {
        const settings = await getNotificationSettings(req.user!.id);
        res.json(settings);
    } catch (err) {
        console.error('Error fetching notification settings:', err);
        res.status(500).json({ error: 'Failed to fetch settings' });
    }
});

app.post('/api/settings/notifications', requireSupabaseAuth, async (req: AuthRequest, res: Response) => {
    try {
        await updateNotificationSettings(req.user!.id, req.body);
        res.json({ status: 'ok' });
    } catch (err) {
        console.error('Error updating notification settings:', err);
        res.status(500).json({ error: 'Failed to update settings' });
    }
});

// 8.1 Contact Sales form
app.post('/api/contact', requireSupabaseAuth, async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.id;
        const { name, email, phone, company, message } = req.body;
        console.log(`[Contact] Inquiry from User: ${userId}`);

        await logActivity(userId, 'sales_inquiry', 'New Enterprise Sales Inquiry', {
            name,
            email,
            phone,
            company,
            message
        }, req.ip);

        res.json({ status: 'ok', message: 'Inquiry received' });
    } catch (err) {
        console.error('Error handling contact form:', err);
        res.status(500).json({ error: 'Failed to submit inquiry' });
    }
});

// 9. Daily Login / Session Token Endpoint
app.post('/api/auth/token', async (req: Request, res: Response) => {
    // 0. Extract potential dashboard user for error attribution
    let dashboardUserId: string | undefined;
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
        try {
            const tempToken = authHeader.split(' ')[1];
            const { data: { user }, error: authWarn } = await supabase.auth.getUser(tempToken);
            if (user) {
                dashboardUserId = user.id;
                console.log(`[Auth Debug] Extracted Dashboard User ID: ${dashboardUserId}`);
            } else {
                console.warn(`[Auth Debug] Failed to extract user from token. Error: ${JSON.stringify(authWarn)}`);
            }
        } catch (e) {
            console.error(`[Auth Debug] Exception extracting user:`, e);
        }
    }

    // 1. Direct API Key Authentication (if body present)
    let { api_key, api_secret } = req.body;

    // Accept apiKey from playground config as well
    if (!api_key && req.body.apiKey) api_key = req.body.apiKey;
    if (!api_secret && req.body.apiSecret) api_secret = req.body.apiSecret;

    if (api_key || api_secret) {
        try {
            api_key = (api_key || '').trim();
            api_secret = (api_secret || '').trim();

            console.log(`[Auth] Attempting login for Key ID: ${api_key}`);
            const userContext = await validateApiKey(api_key, api_secret);
            if (!userContext.valid) {
                console.warn(`[Auth] API Key validation failed for ID: ${api_key}`);

                // If we have a dashboard user, log this failure to them so they see it in their alerts
                if (dashboardUserId) {
                    console.log(`[Auth] Logging failed Playground attempt for User: ${dashboardUserId}`);
                    await logActivity(dashboardUserId, 'error', `Playground: Invalid API credentials used`, { api_key }, 'system');
                    incrementUserMetric(dashboardUserId, 'errors'); // Track in usage errors

                    // Trigger notification check for the actual user
                    console.log(`[Auth] Checking notifications for security alert...`);
                    await checkAndNotify(dashboardUserId, 'email_security', `Security Alert: Invalid API credentials were used in your Playground. ID: ${api_key}`);
                } else {
                    console.warn(`[Auth] Could not attribute failure to a dashboard user (no valid session token found in headers).`);
                }

                return res.status(401).json({ error: 'Invalid Credentials' });
            }

            console.log(`[Auth] API Key valid for user: ${userContext.user_id}`);
            const token = jwt.sign(
                {
                    uid: userContext.user_id,
                    plan: userContext.plan,
                    permissions: {
                        exchanges: userContext.allowed_exchanges,
                        rate_limit: userContext.rate_limit,
                    },
                },
                JWT_SECRET,
                { expiresIn: '24h' }
            );

            return res.json({
                token: token,
                expires_in: 86400,
                type: 'Bearer',
            });
        } catch (error) {
            console.error('[Auth] API Key validation exception:', error);
            return res.status(500).json({ error: 'Internal validation error' });
        }
    }

    // 2. Dashboard usage via Supabase Auth (if extracted above)
    if (authHeader?.startsWith('Bearer ')) {
        try {
            const token = authHeader.split(' ')[1];
            console.log(`[Auth] Verifying Supabase token... (token length: ${token.length})`);
            const { data: { user }, error: authError } = await supabase.auth.getUser(token);

            if (user && !authError) {
                console.log(`[Auth] Supabase token valid for user: ${user.id}`);
                const planData = await getPlanForUser(user.id);
                const plan = planData?.plans || { name: 'free', allowed_exchanges: ['NSE', 'BSE'], rate_limit_hz: 50 };

                const sessionToken = jwt.sign(
                    {
                        uid: user.id,
                        type: 'session',
                        source: 'dashboard',
                        plan: plan.name,
                        permissions: {
                            exchanges: plan.allowed_exchanges,
                            rate_limit: plan.rate_limit_hz
                        }
                    },
                    JWT_SECRET,
                    { expiresIn: '24h' }
                );

                return res.json({
                    token: sessionToken,
                    expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
                });
            } else {
                console.warn(`[Auth] Supabase token verification failed. Error: ${JSON.stringify(authError)}, User: ${!!user}`);
            }
        } catch (error) {
            console.error('[Auth] Supabase token verify exception:', error);
        }
    }

    console.warn(`[Auth] Fallthrough 400: No valid authentication provided. URL: ${req.url}`);
    return res.status(401).json({
        error: 'Authentication required (Supabase JWT or API Key)',
        debug: {
            url: req.url,
            hasAuthHeader: !!authHeader,
            hasBody: !!req.body,
            bodyKeys: req.body ? Object.keys(req.body) : []
        }
    });
});

app.get('/api/health', (_req, res: Response) => {
    const system = getSystemInfo();
    res.json({
        status: system.manager.primaryConnected || system.manager.backupConnected ? 'ok' : 'degraded',
        service: 'api-server',
        manager: system.manager
    });
});

// 4. Instruments Master (Mocked for Discovery)
app.get('/api/instruments', requireSupabaseAuth, (req: AuthRequest, res: Response) => {
    const { exchange, type, search } = req.query;

    // Mock Database of Instruments
    const instruments = [
        // NSE Instruments
        { token: '2885', symbol: 'RELIANCE', name: 'Reliance Industries (NSE)', exchange: 'NSE', type: 'EQUITY' },
        { token: '3045', symbol: 'SBIN', name: 'State Bank of India (NSE)', exchange: 'NSE', type: 'EQUITY' },
        { token: '11536', symbol: 'TCS', name: 'Tata Consultancy Services (NSE)', exchange: 'NSE', type: 'EQUITY' },
        { token: '1594', symbol: 'INFY', name: 'Infosys (NSE)', exchange: 'NSE', type: 'EQUITY' },
        { token: '1333', symbol: 'HDFCBANK', name: 'HDFC Bank (NSE)', exchange: 'NSE', type: 'EQUITY' },

        // BSE Instruments
        { token: '500325', symbol: 'RELIANCE', name: 'Reliance Industries (BSE)', exchange: 'BSE', type: 'EQUITY' },
        { token: '500112', symbol: 'SBIN', name: 'State Bank of India (BSE)', exchange: 'BSE', type: 'EQUITY' },
        { token: '532540', symbol: 'TCS', name: 'Tata Consultancy Services (BSE)', exchange: 'BSE', type: 'EQUITY' },
        { token: '500209', symbol: 'INFY', name: 'Infosys (BSE)', exchange: 'BSE', type: 'EQUITY' },
        { token: '500180', symbol: 'HDFCBANK', name: 'HDFC Bank (BSE)', exchange: 'BSE', type: 'EQUITY' },

        // NFO / Indices
        { token: '26000', symbol: 'NIFTY', name: 'NIFTY 50', exchange: 'NSE', type: 'INDEX' },
        { token: '1', symbol: 'SENSEX', name: 'SENSEX', exchange: 'BSE', type: 'INDEX' },

        // MCX
        { token: '1', symbol: 'CRUDEOIL', name: 'CRUDEOIL FUT', exchange: 'MCX', type: 'FUTURE' },
        { token: '2', symbol: 'GOLD', name: 'GOLD FUT', exchange: 'MCX', type: 'FUTURE' }
    ];

    let results = instruments;

    if (exchange) {
        results = results.filter(i => i.exchange === (exchange as string).toUpperCase());
    }
    if (type) {
        results = results.filter(i => i.type === (type as string).toUpperCase());
    }
    if (search) {
        const q = (search as string).toLowerCase();
        results = results.filter(i => i.symbol.toLowerCase().includes(q) || i.name.toLowerCase().includes(q));
    }

    res.json(results);
});

app.get('/api/ping', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        headers: req.headers,
        env: process.env.ENV || 'unknown'
    });
});

// Global Error Handler
app.use((err: any, req: Request, res: Response, _next: any) => {
    console.error(`[Global Error] ${req.method} ${req.url}:`, err);
    res.status(err.status || 500).json({
        error: err.message || 'Internal Server Error',
        details: err.details || (process.env.ENV === 'development' ? err.stack : undefined)
    });
});

export { app };
