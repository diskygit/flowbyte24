import { useState, useEffect } from 'react';
import { Search, UserCog, Shield, AlertCircle } from 'lucide-react';
import { useApi } from '../../services/api';

export default function AdminUsersPage() {
    const api = useApi();
    const [users, setUsers] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    const fetchUsers = async () => {
        try {
            const data = await api.getAdminUsers();
            setUsers(data);
        } catch (err) {
            console.error('Failed to fetch users:', err);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleUpdatePlan = async (userId: string, currentPlan: string) => {
        const plans = ['basic', 'pro', 'premium'];
        const nextIndex = (plans.indexOf(currentPlan.toLowerCase()) + 1) % plans.length;
        const nextPlan = plans[nextIndex];

        setUpdatingId(userId);
        try {
            await api.updateUserSubscription(userId, nextPlan, 'active');
            await fetchUsers(); // Refresh
        } catch (err) {
            console.error('Update failed:', err);
            alert('Failed to update plan');
        } finally {
            setUpdatingId(null);
        }
    };

    const filteredUsers = users.filter(u =>
        u.user_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.plans?.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-gray-900">User Management</h1>
                <p className="text-gray-600 font-medium mt-1 text-lg">Manage subscriptions and plan overrides.</p>
            </div>

            <div className="flex items-center gap-4 bg-card border border-border p-2 rounded-xl focus-within:ring-2 focus-within:ring-primary/20 transition-all">
                <Search className="w-5 h-5 text-gray-500 ml-2" />
                <input
                    type="text"
                    placeholder="Search by User ID or Plan..."
                    className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-2 placeholder:text-gray-400 text-gray-900 font-bold"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="bg-card border border-border rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-secondary/30 text-xs font-bold text-gray-700 uppercase tracking-wider">
                            <th className="px-6 py-4">User Identity</th>
                            <th className="px-6 py-4">Current Plan</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Expiry</th>
                            <th className="px-6 py-4 text-right">Overrides</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border text-sm">
                        {filteredUsers.length > 0 ? (
                            filteredUsers.map((u) => (
                                <tr key={u.id} className="hover:bg-secondary/10 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                                <Shield className="w-4 h-4" />
                                            </div>
                                            <code className="text-xs font-mono bg-secondary px-2 py-1 rounded text-gray-900 font-bold">{u.user_id}</code>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col gap-1">
                                            <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold uppercase w-fit ${u.status === 'trial' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                                                u.plans?.name === 'premium' ? 'bg-purple-500/10 text-purple-500 border border-purple-500/20' :
                                                    u.plans?.name === 'pro' ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20' :
                                                        'bg-slate-500/10 text-slate-500 border border-slate-500/20'
                                                }`}>
                                                {u.status === 'trial' ? 'Trial' : (u.plans?.name || 'BASIC')}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {(() => {
                                            const { expiry } = (() => {
                                                if (u.current_period_end) return { expiry: new Date(u.current_period_end) };
                                                return { expiry: new Date(new Date(u.created_at).getTime() + 3 * 24 * 60 * 60 * 1000) };
                                            })();

                                            const isExpired = expiry < new Date();

                                            return (
                                                <span className={`flex items-center gap-1.5 capitalize font-bold ${isExpired ? 'text-red-600' : 'text-gray-900'}`}>
                                                    <div className={`w-1.5 h-1.5 rounded-full ${isExpired ? 'bg-red-600 animate-pulse' : (u.status === 'active' || u.status === 'trial' ? 'bg-emerald-500' : 'bg-gray-500')}`} />
                                                    {isExpired ? 'Expired' : u.status}
                                                </span>
                                            );
                                        })()}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col">
                                            {(() => {
                                                const { expiry, isLegacy } = (() => {
                                                    if (u.current_period_end) return { expiry: new Date(u.current_period_end), isLegacy: false };
                                                    return { expiry: new Date(new Date(u.created_at).getTime() + 3 * 24 * 60 * 60 * 1000), isLegacy: true };
                                                })();

                                                return (
                                                    <>
                                                        <span className={`text-xs font-bold uppercase tracking-tight ${expiry < new Date() ? 'text-red-600/90' : 'text-slate-600'}`}>
                                                            {expiry.toLocaleDateString()}
                                                        </span>
                                                        <span className="text-[10px] text-slate-500 font-semibold uppercase">
                                                            {isLegacy ? 'Trial End' : 'Subscription End'}
                                                        </span>
                                                    </>
                                                );
                                            })()}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            onClick={() => handleUpdatePlan(u.user_id, u.plans?.name || 'basic')}
                                            disabled={updatingId === u.user_id}
                                            className="px-3 py-1.5 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-sm disabled:opacity-50 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 ml-auto"
                                        >
                                            <UserCog className="w-3.5 h-3.5" />
                                            Upgrade
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground italic">
                                    <div className="flex flex-col items-center gap-2">
                                        <AlertCircle className="w-8 h-8 opacity-20" />
                                        <span>No matching users found in history.</span>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
