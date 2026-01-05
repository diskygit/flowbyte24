import { useState, useEffect } from 'react';
import { GlassCard } from '../../components/GlassCard';
import { User, Bell, LogOut, Shield, Mail, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useSupabaseAuth } from '../../hooks/useSupabaseAuth';
import { supabase } from '../../lib/supabase';
import { motion } from 'framer-motion';
import { useApi } from '../../services/api';

export default function SettingsPage() {
    const { user, signOut } = useSupabaseAuth();
    const { getNotificationSettings, updateNotificationSettings } = useApi();
    const [settings, setSettings] = useState<any>({
        email_rate_limit: true,
        email_maintenance: true,
        email_usage_reports: false,
        email_security: true
    });
    const [loadingSettings, setLoadingSettings] = useState(true);

    // Password change state
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [updatingPassword, setUpdatingPassword] = useState(false);
    const [passwordStatus, setPasswordStatus] = useState<{ message: string; type: 'success' | 'error' | null }>({
        message: '',
        type: null
    });

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const data = await getNotificationSettings();
                if (data) setSettings(data);
            } catch (err) {
                console.error('Failed to fetch settings:', err);
            } finally {
                setLoadingSettings(false);
            }
        };
        fetchSettings();
    }, []);

    const handleToggle = async (key: string) => {
        const newSettings = { ...settings, [key]: !settings[key] };
        setSettings(newSettings);
        try {
            await updateNotificationSettings(newSettings);
        } catch (err) {
            console.error('Failed to update settings:', err);
        }
    };

    const handlePasswordChange = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentPassword || !newPassword) {
            setPasswordStatus({ message: 'Please fill in both fields', type: 'error' });
            return;
        }
        if (newPassword.length < 6) {
            setPasswordStatus({ message: 'New password must be at least 6 characters', type: 'error' });
            return;
        }

        setUpdatingPassword(true);
        setPasswordStatus({ message: '', type: null });

        try {
            // 1. Re-authenticate for security
            const { error: reauthError } = await supabase.auth.signInWithPassword({
                email: user?.email as string,
                password: currentPassword
            });

            if (reauthError) throw new Error(reauthError.message === 'Invalid login credentials' ? 'Current password is incorrect' : reauthError.message);

            // 2. Update password
            const { error: updateError } = await supabase.auth.updateUser({
                password: newPassword
            });

            if (updateError) throw updateError;

            setPasswordStatus({ message: 'Password updated successfully!', type: 'success' });
            setCurrentPassword('');
            setNewPassword('');
        } catch (err: any) {
            console.error('Password change error:', err);
            setPasswordStatus({ message: err.message || 'Failed to update password', type: 'error' });
        } finally {
            setUpdatingPassword(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <div className="p-3 bg-accent/10 rounded-xl border border-accent/20">
                    <User className="w-6 h-6 text-accent" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">Account Settings</h1>
                    <p className="text-muted-foreground mt-1 text-sm">Manage your profile and platform preferences</p>
                </div>
            </div>

            {/* Profile */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <GlassCard className="p-8">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="p-2 bg-blue-500/10 rounded-lg">
                            <Mail className="w-5 h-5 text-blue-400" />
                        </div>
                        <h3 className="text-lg font-bold text-foreground">Account Profile</h3>
                    </div>

                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Email Address</label>
                                <input
                                    type="email"
                                    disabled
                                    value={user?.email || ''}
                                    className="w-full px-4 py-3 rounded-xl bg-secondary border border-border text-muted-foreground font-medium cursor-not-allowed opacity-70"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Internal Reference ID</label>
                                <input
                                    type="text"
                                    disabled
                                    value={user?.id || ''}
                                    className="w-full px-4 py-3 rounded-xl bg-secondary border border-border text-muted-foreground/50 font-mono text-xs cursor-not-allowed opacity-70"
                                />
                            </div>
                        </div>

                        <div className="pt-8 border-t border-border mt-2">
                            <button
                                onClick={() => signOut()}
                                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-rose-500/5 hover:bg-rose-500/10 text-rose-500 transition-all text-sm font-bold border border-rose-500/20 active:scale-95"
                            >
                                <LogOut className="w-4 h-4" />
                                Sign Out of All Sessions
                            </button>
                        </div>
                    </div>
                </GlassCard>
            </motion.div>

            {/* Security */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <GlassCard className="p-8">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="p-2 bg-emerald-500/10 rounded-lg">
                            <Shield className="w-5 h-5 text-emerald-400" />
                        </div>
                        <h3 className="text-lg font-bold text-foreground">Security & Access</h3>
                    </div>

                    <div className="space-y-6">

                        <form onSubmit={handlePasswordChange} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                                <div className="space-y-2">
                                    <label className="block text-sm font-semibold text-muted-foreground uppercase">Current Password</label>
                                    <input
                                        type="password"
                                        placeholder="••••••••"
                                        value={currentPassword}
                                        onChange={(e) => setCurrentPassword(e.target.value)}
                                        className="w-full px-4 py-3 rounded-xl bg-secondary border border-border text-foreground focus:border-primary focus:outline-none transition-colors"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-semibold text-muted-foreground uppercase">New Password</label>
                                    <input
                                        type="password"
                                        placeholder="••••••••"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        className="w-full px-4 py-3 rounded-xl bg-secondary border border-border text-foreground focus:border-primary focus:outline-none transition-colors"
                                    />
                                </div>

                                {passwordStatus.message && (
                                    <div className={`md:col-span-2 p-4 rounded-xl flex items-center gap-3 text-sm font-medium ${passwordStatus.type === 'success'
                                        ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                                        : 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                                        }`}>
                                        {passwordStatus.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                                        {passwordStatus.message}
                                    </div>
                                )}

                                <div className="md:col-span-2">
                                    <button
                                        type="submit"
                                        disabled={updatingPassword}
                                        className="px-8 py-3 rounded-xl bg-secondary hover:bg-secondary/80 text-foreground font-bold transition-all border border-border shadow-sm active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                    >
                                        {updatingPassword && <Loader2 className="w-4 h-4 animate-spin" />}
                                        Change Password
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </GlassCard>
            </motion.div>

            {/* Notifications */}
            <GlassCard className="p-6">
                <div className="flex items-center gap-3 mb-6">
                    <Bell className="w-5 h-5 text-primary" />
                    <h3 className="text-lg font-bold text-foreground">Notifications</h3>
                </div>

                <div className="space-y-4">
                    {loadingSettings ? (
                        <div className="py-4 text-sm text-muted-foreground italic">Loading your preferences...</div>
                    ) : (
                        [
                            { id: 'email_rate_limit', label: 'Email alerts for rate limit warnings' },
                            { id: 'email_maintenance', label: 'System maintenance notifications' },
                            { id: 'email_usage_reports', label: 'Monthly usage reports' },
                            { id: 'email_security', label: 'Security alerts' },
                        ].map((item) => (
                            <div key={item.id} className="flex items-center gap-3">
                                <input
                                    type="checkbox"
                                    checked={settings[item.id]}
                                    onChange={() => handleToggle(item.id)}
                                    className="w-4 h-4 rounded border-border bg-secondary text-primary focus:ring-primary/20 focus:ring-offset-0 cursor-pointer"
                                />
                                <span className="text-foreground/80 font-medium text-sm cursor-pointer" onClick={() => handleToggle(item.id)}>{item.label}</span>
                            </div>
                        ))
                    )}
                </div>
            </GlassCard>

        </div>
    );
}
