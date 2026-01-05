import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { StatusBadge } from '../../components/StatusBadge';
import { Activity, Key, Users, Database, Server, Wifi, Loader2, Info, AlertTriangle, CheckCircle } from 'lucide-react';
import { useApi } from '../../services/api';

// A simple, reusable Card component for this page
const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
    <div className={`bg-card border border-border rounded-xl shadow-sm ${className}`}>
        {children}
    </div>
);

const CardHeader = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
    <div className={`p-6 border-b border-border ${className}`}>
        <h3 className="text-lg font-semibold text-foreground">{children}</h3>
    </div>
);

const CardContent = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
    <div className={`p-6 ${className}`}>
        {children}
    </div>
);


export default function OverviewPage() {
    const [stats, setStats] = useState<any[]>([]);
    const [systemStatus, setSystemStatus] = useState<any[]>([]);
    const [recentActivity, setRecentActivity] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const { getStats, getSystemStatus, getLogs } = useApi();

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [statsData, statusData, logsData] = await Promise.all([
                    getStats(),
                    getSystemStatus().catch(() => ({ status: 'ok', manager: { primaryConnected: true } })),
                    getLogs()
                ]);

                setStats([
                    { icon: Users, label: 'Active Plan', value: statsData.activePlan, color: 'text-primary' },
                    { icon: Key, label: 'API Keys', value: statsData.apiKeysCount.toString(), color: 'text-accent' },
                    { icon: Activity, label: 'Connected Clients', value: statsData.connectedClients.toString(), color: 'text-status-live' },
                    { icon: Database, label: 'Data Usage (24h)', value: statsData.dataUsage24h, color: 'text-amber-500' },
                ]);

                setSystemStatus([
                    { name: 'Exchange 1 (NSE)', status: statusData.manager?.primaryConnected ? 'live' as const : 'down' as const, icon: Server },
                    { name: 'Exchange 2 (BSE)', status: 'down' as const, icon: Server },
                    { name: 'Manager Node', status: statusData.status === 'ok' ? 'live' as const : 'down' as const, icon: Wifi },
                    { name: 'SQL Schema', status: 'live' as const, icon: Database },
                ]);

                setRecentActivity(logsData.slice(0, 4).map((l: any) => ({
                    time: l.time,
                    event: l.event,
                    type: l.type
                })));
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [getStats, getSystemStatus, getLogs]);


    if (loading) {
        return (
            <div className="h-full flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    const getActivityIcon = (type: string) => {
        switch (type) {
            case 'info': return <Info className="w-4 h-4 text-primary" />;
            case 'warning': return <AlertTriangle className="w-4 h-4 text-status-warning" />;
            default: return <CheckCircle className="w-4 h-4 text-status-live" />;
        }
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-foreground">Dashboard Overview</h1>
                <p className="text-muted-foreground mt-1 text-base">Monitor your API usage and system health in real-time.</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <Card className="h-full">
                                <CardContent>
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                                            <p className="text-3xl font-bold text-foreground tracking-tight">{stat.value}</p>
                                        </div>
                                        <div className={`p-2 rounded-lg bg-secondary ${stat.color}`}>
                                            <Icon className="w-6 h-6" />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* System Status */}
                <Card className="lg:col-span-2">
                    <CardHeader>System Status</CardHeader>
                    <CardContent className="space-y-4">
                        {systemStatus.map((system) => {
                            const Icon = system.icon;
                            return (
                                <div key={system.name} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                                    <div className="flex items-center gap-3">
                                        <Icon className="w-5 h-5 text-muted-foreground" />
                                        <span className="text-sm font-medium text-foreground">{system.name}</span>
                                    </div>
                                    <StatusBadge status={system.status} />
                                </div>
                            );
                        })}
                    </CardContent>
                </Card>

                {/* Recent Activity */}
                <Card className="lg:col-span-3">
                    <CardHeader>Recent Activity</CardHeader>
                    <CardContent className="space-y-5">
                        {recentActivity.map((activity, idx) => (
                            <div key={idx} className="flex items-start gap-4">
                                <div className="mt-1">
                                    {getActivityIcon(activity.type)}
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm text-foreground">{activity.event}</p>
                                    <p className="text-xs text-muted-foreground mt-0.5">{activity.time}</p>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

