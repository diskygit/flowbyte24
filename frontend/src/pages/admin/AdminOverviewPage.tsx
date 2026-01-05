import { useState, useEffect } from 'react';
import { Activity, Users, Zap, Clock, Cpu, HardDrive, RefreshCw } from 'lucide-react';
import { useApi } from '../../services/api';

export default function AdminOverviewPage() {
    const api = useApi();
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const fetchStats = async () => {
        try {
            const data = await api.getAdminSystem();
            setStats(data);
        } catch (err) {
            console.error('Failed to fetch admin stats:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
        const interval = setInterval(fetchStats, 5000);
        return () => clearInterval(interval);
    }, []);

    if (loading && !stats) return <div className="p-8">Loading system stats...</div>;

    const formatBytes = (bytes: number) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const StatusCard = ({ title, value, icon: Icon, color }: any) => (
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm">
            <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-bold text-gray-900 uppercase tracking-wider">{title}</p>
                <div className={`p-2 rounded-lg ${color} bg-opacity-10`}>
                    <Icon className={`w-5 h-5 ${color.replace('bg-', 'text-')}`} />
                </div>
            </div>
            <p className="text-3xl font-bold tracking-tight text-gray-900">{value}</p>
        </div>
    );

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900">System Health</h1>
                    <p className="text-gray-600 font-medium mt-1 text-lg">Global infrastructure overview.</p>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-700 font-semibold bg-secondary/50 px-3 py-1.5 rounded-full border border-border">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin-slow" />
                    Live Monitoring
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatusCard
                    title="Active Connections"
                    value={stats?.clients || 0}
                    icon={Users}
                    color="bg-blue-500"
                />
                <StatusCard
                    title="Broadcast Rate"
                    value={`${stats?.ticksPerSec || 0} msgs/s`}
                    icon={Zap}
                    color="bg-yellow-500"
                />
                <StatusCard
                    title="Upstream Source"
                    value={stats?.activeSource?.toUpperCase() || 'NONE'}
                    icon={Activity}
                    color="bg-green-500"
                />
                <StatusCard
                    title="System Uptime"
                    value={`${Math.floor((stats?.uptime || 0) / 3600)}h ${Math.floor(((stats?.uptime || 0) % 3600) / 60)}m`}
                    icon={Clock}
                    color="bg-purple-500"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-card border border-border rounded-xl p-8">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <Cpu className="w-6 h-6 text-primary" />
                        Memory Utilization (RSS)
                    </h3>
                    <div className="space-y-6">
                        <div className="flex justify-between items-end">
                            <span className="text-sm font-bold text-gray-600">Internal Heap Space</span>
                            <span className="text-2xl font-bold text-gray-900">{formatBytes(stats?.memory?.heapUsed || 0)}</span>
                        </div>
                        <div className="w-full bg-secondary h-3 rounded-full overflow-hidden">
                            <div
                                className="bg-primary h-full transition-all duration-1000"
                                style={{ width: `${Math.min(100, ((stats?.memory?.heapUsed || 0) / (stats?.memory?.heapTotal || 1)) * 100)}%` }}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                            <div>
                                <p className="text-xs text-gray-500 font-bold uppercase">Heap Total</p>
                                <p className="text-lg font-bold text-gray-900">{formatBytes(stats?.memory?.heapTotal || 0)}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 font-bold uppercase">External (RSS)</p>
                                <p className="text-lg font-bold text-gray-900">{formatBytes(stats?.memory?.rss || 0)}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-card border border-border rounded-xl p-8">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <HardDrive className="w-6 h-6 text-primary" />
                        Administrative Tasks
                    </h3>
                    <div className="flex flex-col h-full justify-between gap-6">
                        <div className="p-4 bg-secondary/30 rounded-lg flex items-center justify-between">
                            <div>
                                <p className="font-bold text-gray-900">Active Metric Buffers</p>
                                <p className="text-xs text-gray-600 font-medium mt-0.5">Users with unsaved session data</p>
                            </div>
                            <span className="text-2xl font-bold text-primary">{stats?.metricsFlushing || 0}</span>
                        </div>

                        <div className="pt-4 border-t border-border">
                            <button
                                onClick={async () => {
                                    if (confirm('Are you sure you want to trigger monthly reports for ALL users?')) {
                                        try {
                                            await api.triggerAdminReports();
                                            alert('Monthly reports dispatched successfully!');
                                        } catch (e) {
                                            alert('Failed to trigger reports.');
                                        }
                                    }
                                }}
                                className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-primary text-primary-foreground rounded-lg font-bold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
                            >
                                <RefreshCw className="w-4 h-4" />
                                Dispatch Monthly Reports
                            </button>
                            <p className="text-[11px] text-slate-500 font-medium mt-3 text-center transition-opacity hover:opacity-100 opacity-80">
                                This will aggregate usage for the previous month and email all opted-in users via Resend.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
