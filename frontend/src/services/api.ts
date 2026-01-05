import { supabase } from '../lib/supabase';

export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

const authenticatedFetch = async (endpoint: string, options: RequestInit = {}) => {
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
        throw new Error("User not authenticated");
    }

    const headers = {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${session.access_token}`,
        ...options.headers,
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (!response.ok) {
        let errorData: any = {};
        const contentType = response.headers.get('content-type');
        try {
            if (contentType && contentType.includes('application/json')) {
                errorData = await response.json();
            } else {
                errorData = { text: await response.text() };
            }
        } catch (e) {
            errorData = { error: 'Failed to parse error response', details: e };
        }

        const errorMessage = errorData.error || errorData.message || errorData.text || `Request to ${endpoint} failed with status ${response.status}`;
        console.error(`[API Error] ${endpoint} (${response.status}):`, errorData);
        throw new Error(errorMessage);
    }

    return response.json();
};

const apiService = {
    fetch: authenticatedFetch,

    // specific methods
    createApiKey: (label: string) => authenticatedFetch('/api/keys', {
        method: 'POST',
        body: JSON.stringify({ label })
    }),

    listApiKeys: () => authenticatedFetch('/api/keys'),

    deleteApiKey: (keyId: string) => authenticatedFetch(`/api/keys/${keyId}`, {
        method: 'DELETE'
    }),

    getSystemStatus: () => authenticatedFetch('/api/health'),
    getStats: () => authenticatedFetch('/api/stats'),
    getLogs: () => authenticatedFetch('/api/logs'),
    getUsage: (range: string = '7d') => authenticatedFetch(`/api/usage?range=${range}`),
    getPlans: () => authenticatedFetch('/api/plans'),
    getUserPlan: () => authenticatedFetch('/api/stats'),

    // Auth & Billing
    initTrial: () => authenticatedFetch('/api/auth/init', { method: 'POST' }),
    createCheckoutSession: (planId: string) => authenticatedFetch('/api/billing/checkout', {
        method: 'POST',
        body: JSON.stringify({ planId })
    }),
    upgradeSubscription: (planId: string, planName: string) => authenticatedFetch('/api/subscription/upgrade', {
        method: 'POST',
        body: JSON.stringify({ planId, planName })
    }),
    getNotificationSettings: () => authenticatedFetch('/api/settings/notifications'),
    updateNotificationSettings: (settings: any) => authenticatedFetch('/api/settings/notifications', {
        method: 'POST',
        body: JSON.stringify(settings)
    }),
    getNotifications: () => authenticatedFetch('/api/notifications'),
    markNotificationsRead: () => authenticatedFetch('/api/notifications/read', { method: 'POST' }),
    submitInquiry: (data: any) => authenticatedFetch('/api/contact', {
        method: 'POST',
        body: JSON.stringify(data)
    }),

    // Admin Endpoints
    getAdminSystem: () => authenticatedFetch('/api/admin/system'),
    getAdminUsers: () => authenticatedFetch('/api/admin/users'),
    updateUserSubscription: (userId: string, plan: string, status: string) =>
        authenticatedFetch(`/api/admin/users/${userId}/subscription`, {
            method: 'POST',
            body: JSON.stringify({ plan, status })
        }),
    getAdminLogs: () => authenticatedFetch('/api/admin/all-logs'),
    triggerAdminReports: () => authenticatedFetch('/api/admin/trigger-reports', { method: 'POST' }),
};

export const useApi = () => apiService;

