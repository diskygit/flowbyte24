import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import crypto from 'crypto';
import fs from 'fs';
import { Resend } from 'resend';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export const supabase = createClient(supabaseUrl, supabaseKey);

// Initialize Resend (Optional)
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
if (!resend) {
    console.warn('⚠️ [Config] RESEND_API_KEY is missing. Notifications will only be simulated in the console.');
}

const RAW_KEY = process.env.ENCRYPTION_KEY || 'default-fallback-secret-key-12345';
// Use scrypt to derive a consistent 32-byte key from any input string
const ENCRYPTION_KEY = crypto.scryptSync(RAW_KEY, 'flowbyte-salt', 32);
const IV_LENGTH = 16; // For AES-CBC, this is always 16 bytes

// Helper for AES-256-CBC Encryption
function encrypt(text: string) {
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv('aes-256-cbc', ENCRYPTION_KEY, iv);
    let encrypted = cipher.update(text);
    encrypted = Buffer.concat([encrypted, cipher.final()]);
    return iv.toString('hex') + ':' + encrypted.toString('hex');
}

// Helper for AES-256-CBC Decryption
function decrypt(text: string) {
    try {
        const textParts = text.split(':');
        const iv = Buffer.from(textParts.shift()!, 'hex');
        const encryptedText = Buffer.from(textParts.join(':'), 'hex');
        const decipher = crypto.createDecipheriv('aes-256-cbc', ENCRYPTION_KEY, iv);
        let decrypted = decipher.update(encryptedText);
        decrypted = Buffer.concat([decrypted, decipher.final()]);
        return decrypted.toString();
    } catch (err) {
        console.error('Decryption failed:', err);
        return 'DECRYPTION_FAILED';
    }
}

// --- Activity Logging ---
export async function logActivity(userId: string, type: string, event: string, metadata: any = {}, ip: string = '') {
    try {
        await supabase.from('activity_logs').insert({
            user_id: userId,
            type,
            event,
            metadata,
            ip_address: ip
        });
    } catch (err) {
        console.error('Failed to log activity:', err);
    }
}

export async function getLogs(userId: string, limit: number = 50) {
    const { data, error } = await supabase
        .from('activity_logs')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);

    if (error) throw error;
    return data.map(log => ({
        ...log,
        time: new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: ['info', 'success', 'warning', 'error'].includes(log.type) ? log.type : (log.type === 'api_key' ? 'success' : 'info')
    }));
}

export async function getAllLogs(limit: number = 200) {
    const { data: logs, error } = await supabase
        .from('activity_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);

    if (error) throw error;

    // Fetch user details for unique user_ids
    const uniqueUserIds = Array.from(new Set(logs.map(l => l.user_id)));
    const userMap = new Map<string, { email: string, name?: string }>();

    await Promise.all(uniqueUserIds.map(async (uid) => {
        const { data: { user }, error: uErr } = await supabase.auth.admin.getUserById(uid);
        if (user) {
            userMap.set(uid, {
                email: user.email || 'No Email',
                name: user.user_metadata?.full_name || user.user_metadata?.name
            });
        }
    }));

    return logs.map(log => {
        const userDetails = userMap.get(log.user_id);
        return {
            ...log,
            user_email: userDetails?.email || 'Unknown',
            user_name: userDetails?.name,
            time: new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            type: ['info', 'success', 'warning', 'error'].includes(log.type) ? log.type : (log.type === 'api_key' ? 'success' : 'info')
        };
    });
}

export async function flushMetrics(userId: string, messages: number, bytes: number, errors: number) {
    try {
        const hourTimestamp = new Date();
        hourTimestamp.setMinutes(0, 0, 0);

        // Upsert hourly bucket
        const { error } = await supabase.rpc('increment_usage', {
            p_user_id: userId,
            p_messages: messages,
            p_bytes: bytes,
            p_errors: errors,
            p_timestamp: hourTimestamp.toISOString()
        });

        if (error) {
            // Fallback to manual upsert if RPC doesn't exist (Production should have RPC)
            const { error: upsertError } = await supabase
                .from('usage_metrics')
                .upsert({
                    user_id: userId,
                    timestamp: hourTimestamp.toISOString(),
                    messages_count: messages,
                    bytes_count: bytes,
                    errors_count: errors
                }, { onConflict: 'user_id,timestamp' });

            if (upsertError) throw upsertError;
        }
    } catch (err) {
        console.error('Failed to flush metrics:', err);
    }
}

export async function getUsageStats(userId: string) {
    const { state } = require('../manager/state');

    // 1. Fetch historical metrics from DB
    const { data: dbMetrics, error } = await supabase
        .from('usage_metrics')
        .select('*')
        .eq('user_id', userId)
        .order('timestamp', { ascending: true });

    if (error) {
        console.error('Error fetching metrics from DB:', error);
    }

    // 2. Aggregate Today's Totals (DB + Live in-memory)
    const today = new Date().toISOString().split('T')[0];
    const historicalToday = dbMetrics?.filter(m => m.timestamp.startsWith(today)) || [];
    const liveMetrics = state.userMetrics.get(userId) || { messages: 0, bytes: 0, errors: 0 };

    const messagesToday = historicalToday.reduce((sum, m) => sum + (m.messages_count || 0), 0) + liveMetrics.messages;
    const bandwidthBytes = historicalToday.reduce((sum, m) => sum + (m.bytes_count || 0), 0) + liveMetrics.bytes;
    const errorsToday = historicalToday.reduce((sum, m) => sum + (m.errors_count || 0), 0) + liveMetrics.errors;

    // 3. Build Hourly Load (Last 24 buckets)
    const hourlyLoad = Array.from({ length: 24 }, (_, i) => {
        const d = new Date();
        d.setHours(d.getHours() - (23 - i), 0, 0, 0);
        const ts = d.toISOString();
        const match = dbMetrics?.find(m => m.timestamp === ts);

        // If it's the current hour, add live state
        let count = match?.messages_count || 0;
        const currentHourStart = new Date();
        currentHourStart.setMinutes(0, 0, 0);
        if (ts === currentHourStart.toISOString()) {
            count += liveMetrics.messages;
        }

        return {
            hour: `${d.getHours()}:00`,
            load: count
        };
    });

    // 4. Build Weekly Data
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeklyData = days.map((day, i) => {
        const dayMetrics = dbMetrics?.filter(m => new Date(m.timestamp).getDay() === i) || [];
        let messages = dayMetrics.reduce((sum, m) => sum + (m.messages_count || 0), 0);
        let errors = dayMetrics.reduce((sum, m) => sum + (m.errors_count || 0), 0);

        // Add live data for today
        if (i === new Date().getDay()) {
            messages += liveMetrics.messages;
            errors += liveMetrics.errors;
        }

        return { day, messages, errors };
    });

    return {
        messagesToday,
        rateLimit: 100, // Pull from plan in real production
        bandwidthBytes,
        errorRate: messagesToday > 0 ? errorsToday / messagesToday : 0,
        weeklyData,
        hourlyLoad
    };
}

// --- Helpers ---

// Hash function for secrets
function hashSecret(secret: string): string {
    return crypto.createHash('sha256').update(secret).digest('hex');
}

// Generate a secure random string
function generateSecret(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex');
}

// --- DB Functions ---

export async function validateApiKey(apiKey: string, apiSecret: string) {
    // 1. apiKey input is expected to be "fb_live_<prefix>_<secret_part>..." OR just the prefix logic.
    // Actually, usually you pass the KeyID (public) and Secret (private). 
    // Let's assume input `apiKey` is the Key ID (UUID) or Prefix, and `apiSecret` is the raw secret.

    // However, looking at the previous mock, we used "fb_live_test" as the key.
    // Let's standardize: 
    // Client sends: { api_key: "fb_...", api_secret: "raw_..." }

    // We will look up by `key_prefix` (first 8 chars of match inside?)
    // To make it simple and secure: 
    // api_key = <UUID> (Public ID)
    // api_secret = <RandomString> (Private)

    // OR we follow a Stripe-like pattern: "fb_live_..." as the KEY (which contains the secret?). 
    // The Schema has `key_prefix` and `secret_hash`.
    // Let's assume the user sends the RAW SECRET as `api_secret`.
    // And `api_key` in the request is actually the Key ID (UUID).

    // --- TEST MODE FOR DEVELOPMENT ---
    if (apiKey === "fb_live_test") {
        return {
            valid: true,
            user_id: "user_mock_123",
            plan: "premium", // Current active sub in image
            allowed_exchanges: ["NSE", "BSE", "MCX"],
            allowed_channels: ["market", "depth"],
            rate_limit: 100
        };
    }
    // ---------------------------------

    const log = (msg: string) => {
        console.log(`[DB Debug] ${msg}`);
    };

    try {
        log(`Looking up key ID: ${apiKey}`);

        // 1. Fetch key record
        const { data: keyData, error: keyError } = await supabase
            .from('api_keys')
            .select('*')
            .eq('id', apiKey)
            .single();

        if (keyError || !keyData) {
            log(`Key ID NOT FOUND or Error! Details: ${JSON.stringify(keyError)}`);
            return { valid: false };
        }

        // 2. Verify Hash
        const incomingHash = hashSecret(apiSecret);
        log(`Input Secret (len: ${apiSecret.length})`);

        if (incomingHash !== keyData.secret_hash) {
            log(`Mismatch detected! Input Hash: ${incomingHash.substring(0, 8)}... DB Hash: ${keyData.secret_hash.substring(0, 8)}...`);
            await logActivity(keyData.user_id, 'warning', `Secret mismatch for API key (Security Alert)`, { key_id: apiKey }, 'system');

            // Trigger Notification check
            await checkAndNotify(keyData.user_id, 'email_security', `Security Alert: A mismatching secret was used for API key ${apiKey}. If this wasn't you, please rotate your keys.`);

            return { valid: false };
        }

        // 3. Check Expiry
        if (keyData.expires_at && new Date(keyData.expires_at) < new Date()) {
            log(`Key expired: ${apiKey}`);
            return { valid: false };
        }

        // 4. Construct Context
        // Check Subscription Status First
        const subStatus = await checkSubscriptionStatus(keyData.user_id);

        if (!subStatus.valid) {
            log(`Validation FAILED: User ${keyData.user_id} has invalid subscription (${subStatus.reason})`);
            return { valid: false };
        }

        // Fetch plan details
        const sub = await getPlanForUser(keyData.user_id);
        let plan = sub?.plans;

        if (!plan) {
            // Fallback to free plan
            plan = { name: 'free', rate_limit_hz: 5, allowed_exchanges: ['NSE'] };
        }

        log(`Validation successful for user ${keyData.user_id}. Plan: ${plan.name}`);

        return {
            valid: true,
            user_id: keyData.user_id,
            plan: plan.name,
            allowed_exchanges: plan.allowed_exchanges,
            rate_limit: plan.rate_limit_hz
        };
    } catch (err: any) {
        console.error('[DB Error] Critical failure in validateApiKey:', err);
        return { valid: false };
    }
}

export async function getAllUsers() {
    // 1. Fetch Users and Subscriptions
    const { data, error } = await supabase
        .from('subscriptions')
        .select('*, plans(*)');

    if (error) throw error;

    // 2. Fetch User metadata (emails) from auth.users via RPC or Admin API
    // Note: In a real app, users and their profiles are often in a public.profiles table
    // For now, we'll return what we have in subscriptions
    return data;
}

export async function adminUpdateSubscription(userId: string, planName: string, status: string = 'active', durationDays: number = 30) {
    // 1. Get Plan ID
    const { data: plan } = await supabase
        .from('plans')
        .select('id')
        .eq('name', planName)
        .single();

    if (!plan) throw new Error(`Plan ${planName} not found`);

    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + durationDays);

    // 2. Update Subscription
    console.log(`[DB] Updating subscription for ${userId} to ${planName} (${plan.id}), status: ${status}, expiry: ${expiryDate.toISOString()}`);

    const { error } = await supabase
        .from('subscriptions')
        .update({
            plan_id: plan.id,
            status: status,
            current_period_start: new Date().toISOString(),
            current_period_end: expiryDate.toISOString()
        })
        .eq('user_id', userId);

    if (error) {
        console.error(`[DB Error] Update failed for ${userId}:`, error);
        throw error;
    }

    await logActivity(userId, 'billing', `Admin updated plan to ${planName.toUpperCase()} (${durationDays} days)`, {
        plan: planName,
        duration: durationDays,
        expiry: expiryDate.toISOString()
    });
}

export async function createApiKey(userId: string, label: string) {
    const log = (msg: string) => {
        console.log(`[DB Debug - createApiKey] ${msg}`);
    };

    try {
        log(`Attempting to create API key for user: ${userId} with label: ${label}`);

        // 1. Generate Secret
        const prefix = 'fb_live_';
        const rawSecret = generateSecret(24); // e.g., a4e3...
        const secretHash = hashSecret(rawSecret);
        const secretEncrypted = encrypt(rawSecret);
        log(`Generated raw secret (len: ${rawSecret.length}), hash: ${secretHash.substring(0, 8)}..., encrypted (len: ${secretEncrypted.length})`);

        // 2. Insert into DB
        const { data, error } = await supabase
            .from('api_keys')
            .insert({
                user_id: userId,
                label: label,
                key_prefix: prefix + rawSecret.substring(0, 4), // Store a hint
                secret_hash: secretHash,
                secret_encrypted: secretEncrypted, // NEW FIELD
                permissions: {}, // Default
            })
            .select()
            .single();

        if (error) {
            log(`Error inserting API key: ${error.message}`);
            throw error;
        }

        log(`Successfully created API key with ID: ${data.id} for user: ${userId}`);

        return {
            key_id: data.id,
            api_secret: rawSecret,
            full_key_display: `${prefix}...`
        };
    } catch (err) {
        console.error('[DB Error] Failed to create API key:', err);
        throw err; // Re-throw to be handled by caller
    }
}

export async function listApiKeys(userId: string) {
    const { data, error } = await supabase
        .from('api_keys')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

    if (error) throw error;

    // Decrypt secrets for display
    return data.map(key => ({
        ...key,
        api_secret: key.secret_encrypted ? decrypt(key.secret_encrypted) : null
    }));
}

export async function getPlanForUser(userId: string) {
    // --- TEST MODE BYPASS ---
    if (userId === 'user_master_tester') {
        return {
            user_id: userId,
            status: 'active',
            plans: {
                name: 'premium',
                allowed_exchanges: ['NSE', 'BSE', 'MCX'],
                allowed_channels: ['market', 'depth']
            }
        };
    }
    // ------------------------

    const { data, error } = await supabase
        .from('subscriptions')
        .select('*, plans(*)')
        .eq('user_id', userId)
        .single();

    if (error) return null;
    return data;
}

// --- Subscription Logic ---

export async function initTrialSubscription(userId: string) {
    console.log(`[initTrialSubscription] Starting for user: ${userId}`);

    // Check if exists
    const existing = await getPlanForUser(userId);
    if (existing) {
        console.log(`[initTrialSubscription] User already has subscription: ${existing.id}`);
        return existing;
    }

    // Fetch the 'pro' plan UUID from the plans table
    const { data: proPlan, error: planError } = await supabase
        .from('plans')
        .select('id')
        .eq('name', 'pro')
        .single();

    if (planError || !proPlan) {
        console.error('[initTrialSubscription] Failed to fetch pro plan:', planError);
        throw new Error('Pro plan not found in database');
    }

    console.log(`[initTrialSubscription] Found pro plan with ID: ${proPlan.id}`);

    const trialDays = 3;
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + trialDays);

    const { data, error } = await supabase
        .from('subscriptions')
        .insert({
            user_id: userId,
            plan_id: proPlan.id,
            status: 'trial',
            current_period_end: expiry.toISOString()
        })
        .select()
        .single();

    if (error) {
        console.error('[initTrialSubscription] Failed to create subscription:', error);
        throw error;
    }

    console.log(`[initTrialSubscription] Successfully created trial subscription: ${data.id}`);
    await logActivity(userId, 'info', `Initialized 3-day Pro Trial`, { sub_id: data.id });
    return data;
}

export async function checkSubscriptionStatus(userId: string): Promise<{ valid: boolean; reason?: string; plan?: string }> {
    const sub = await getPlanForUser(userId);

    if (!sub) return { valid: false, reason: 'No Subscription' };

    // 1. Check Hard Status Blocks first
    if (sub.status === 'expired') return { valid: false, reason: 'Account Expired', plan: sub.plans?.name };
    if (sub.status === 'canceled') return { valid: false, reason: 'Subscription Canceled', plan: sub.plans?.name };

    // If it's not active or trial, and we already checked expired/canceled, it's some other invalid state
    if (sub.status !== 'active' && sub.status !== 'trial') {
        return { valid: false, reason: `Status: ${sub.status}`, plan: sub.plans?.name };
    }

    const now = new Date();

    // 2. Check Expiry Dates
    if (!sub.current_period_end) {
        // Fallback for missing dates (legacy or newly initialized)
        const createdAt = new Date(sub.created_at);
        const trialDays = 3;
        const fallbackExpiry = new Date(createdAt.getTime() + (trialDays * 24 * 60 * 60 * 1000));

        if (now > fallbackExpiry) {
            return { valid: false, reason: 'Trial Period Expired (Legacy)', plan: sub.plans?.name };
        }
        return { valid: true, plan: sub.plans?.name || 'Trial' };
    }

    // Explicit date check
    const expiry = new Date(sub.current_period_end);
    if (now > expiry) {
        return {
            valid: false,
            reason: sub.status === 'trial' ? 'Trial Period Expired' : 'Subscription Expired',
            plan: sub.plans?.name
        };
    }

    return { valid: true, plan: sub.plans?.name || (sub.status === 'trial' ? 'Trial' : 'Active') };
}

// --- Notification Settings ---
export async function getNotificationSettings(userId: string) {
    const { data, error } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

    if (error) throw error;

    // Default settings if none exist
    if (!data) {
        return {
            email_rate_limit: true,
            email_maintenance: true,
            email_usage_reports: false,
            email_security: true
        };
    }

    return data;
}

export async function updateNotificationSettings(userId: string, settings: any) {
    const { error } = await supabase
        .from('user_settings')
        .upsert({
            user_id: userId,
            ...settings,
            updated_at: new Date().toISOString()
        });

    if (error) throw error;
}

export async function getNotifications(userId: string, limit: number = 20) {
    const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);

    if (error) throw error;
    return data;
}

export async function markNotificationsAsRead(userId: string) {
    const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('user_id', userId)
        .eq('read', false);

    if (error) throw error;
}

export async function sendNotification(userId: string, type: string, message: string) {
    // 1. Log to console for real-time terminal debugging
    const { data: userData } = await supabase.auth.admin.getUserById(userId);
    const email = userData?.user?.email;

    if (!email) {
        console.warn(`[Notification] Could not find email for user ${userId}. Skipping delivery.`);
        return;
    }

    console.log(`\n🔔 [NOTIFICATION] Sending ${type.toUpperCase()} alert to ${email}`);
    console.log(`✉️ Message: ${message}`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

    // 2. Real Email Delivery (if Resend is configured)
    if (resend) {
        try {
            const { error } = await resend.emails.send({
                from: 'FlowByte Alerts <onboarding@resend.dev>', // Default for unverified domains
                to: [email],
                subject: `FlowByte: ${type.toUpperCase()} Notification`,
                text: message,
            });

            if (error) {
                console.error('[Resend Error] Failed to send email:', error);
            } else {
                console.log(`📧 [Resend] Live email dispatched successfully.`);
            }
        } catch (err) {
            console.error('[Resend Exception] Error sending email:', err);
        }
    } else {
        console.log(`ℹ️ [Email Simulation] Set RESEND_API_KEY in .env to enable real delivery.`);
    }

    // 3. Persist to DB for In-App UI
    try {
        await supabase.from('notifications').insert({
            user_id: userId,
            type,
            message,
            read: false
        });
    } catch (err) {
        console.error('Failed to persist notification:', err);
    }
}

export async function checkAndNotify(userId: string, settingKey: string, message: string) {
    try {
        const settings = await getNotificationSettings(userId);
        if (settings[settingKey]) {
            await sendNotification(userId, settingKey.replace('email_', ''), message);
        } else {
            console.log(`ℹ️ [Notification Skipped] Setting "${settingKey}" is disabled for user ${userId}`);
        }
    } catch (err) {
        console.error('Error in checkAndNotify:', err);
    }
}

export async function generateMonthlyReports() {
    console.log('[Reports] Starting Monthly Usage Report generation...');
    try {
        // 1. Calculate Date Range (Previous Month)
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

        // 2. Fetch all users with Monthly Report setting enabled
        const { data: usersToNotify, error: usersError } = await supabase
            .from('user_settings')
            .select('user_id')
            .eq('email_usage_reports', true);

        if (usersError) throw usersError;
        if (!usersToNotify || usersToNotify.length === 0) {
            console.log('[Reports] No users opted into monthly reports.');
            return;
        }

        // 3. For each user, aggregate metrics
        for (const { user_id } of usersToNotify) {
            const { data: metrics, error: metricsError } = await supabase
                .from('usage_metrics')
                .select('messages_count, bytes_count, errors_count')
                .eq('user_id', user_id)
                .gte('timestamp', start.toISOString())
                .lte('timestamp', end.toISOString());

            if (metricsError) {
                console.error(`[Reports] Error fetching metrics for ${user_id}:`, metricsError);
                continue;
            }

            const totalMsgs = metrics.reduce((sum, m) => sum + (m.messages_count || 0), 0);
            const totalBytes = metrics.reduce((sum, m) => sum + (m.bytes_count || 0), 0);
            const totalErrors = metrics.reduce((sum, m) => sum + (m.errors_count || 0), 0);

            if (totalMsgs === 0) continue; // Skip if no usage

            const mbUsed = (totalBytes / (1024 * 1024)).toFixed(2);
            const errorRate = ((totalErrors / totalMsgs) * 100).toFixed(2);
            const monthName = start.toLocaleString('default', { month: 'long' });

            const reportMessage = `
📈 Monthly Usage Report: ${monthName}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Total Messages: ${totalMsgs}
Data Consumed: ${mbUsed} MB
Errors Encountered: ${totalErrors} (${errorRate}%)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Thank you for using FlowByte24! Check your dashboard for more details.
            `;

            await sendNotification(user_id, 'usage', reportMessage);
        }

        console.log(`[Reports] Successfully processed reports for ${usersToNotify.length} users.`);
    } catch (err) {
        console.error('[Reports] Critical error in generateMonthlyReports:', err);
    }
}

