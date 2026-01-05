import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '../../components/GlassCard';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Calendar, Loader2 } from 'lucide-react';
import { useApi } from '../../services/api';

export default function UsagePage() {
    const [usageData, setUsageData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isMounted, setIsMounted] = useState(false);
    const [timeRange, setTimeRange] = useState('7d');
    const [recentLogs, setRecentLogs] = useState<any[]>([]);
    const { getUsage, getLogs } = useApi();

    const fetchUsageData = async () => {
        try {
            const [data, logs] = await Promise.all([
                getUsage(timeRange),
                getLogs()
            ]);
            setUsageData(data);
            setRecentLogs(logs.filter((l: any) => l.type === 'error' || l.type === 'warning' || (l.metadata && l.metadata.severity === 'warning')));
        } catch (err) {
            console.error('Failed to fetch usage:', err);
        } finally {
            setLoading(false);
        }
    };

    const chartContainerRef1 = useRef<HTMLDivElement>(null);
    const chartContainerRef2 = useRef<HTMLDivElement>(null);
    const [chart1Ready, setChart1Ready] = useState(false);
    const [chart2Ready, setChart2Ready] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        fetchUsageData();
    }, [getUsage, getLogs, timeRange]);

    useEffect(() => {
        if (!chartContainerRef1.current) return;

        const observer = new ResizeObserver((entries) => {
            for (const entry of entries) {
                const { width, height } = entry.contentRect;
                if (width > 0 && height > 0) {
                    setChart1Ready(true);
                }
            }
        });

        observer.observe(chartContainerRef1.current);
        return () => observer.disconnect();
    }, [isMounted, loading, usageData]);

    useEffect(() => {
        if (!chartContainerRef2.current) return;

        const observer = new ResizeObserver((entries) => {
            for (const entry of entries) {
                const { width, height } = entry.contentRect;
                if (width > 0 && height > 0) {
                    setChart2Ready(true);
                }
            }
        });

        observer.observe(chartContainerRef2.current);
        return () => observer.disconnect();
    }, [isMounted, loading, usageData]);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">Usage & Limits</h1>
                    <p className="text-muted-foreground mt-1 text-sm">Monitor your API usage and rate limits</p>
                </div>
                <div className="relative group">
                    <button className="px-4 py-2 rounded-lg bg-secondary hover:bg-secondary/80 flex items-center gap-2 text-foreground transition-colors border border-border">
                        <Calendar className="w-5 h-5 text-primary" />
                        <span>{timeRange === '24h' ? 'Last 24 hours' : timeRange === '3d' ? 'Last 3 days' : 'Last 7 days'}</span>
                    </button>
                    <div className="absolute right-0 mt-2 w-48 py-2 bg-card border border-border rounded-xl shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-all z-50">
                        {['24h', '3d', '7d'].map((range) => (
                            <button
                                key={range}
                                onClick={() => setTimeRange(range)}
                                className={`w-full px-4 py-2 text-left hover:bg-muted transition-colors ${timeRange === range ? 'text-primary font-medium' : 'text-foreground'}`}
                            >
                                {range === '24h' ? 'Last 24 hours' : range === '3d' ? 'Last 3 days' : 'Last 7 days'}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Current Usage */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                    <Loader2 className="w-10 h-10 text-primary animate-spin" />
                    <p className="text-muted-foreground">Loading usage metrics...</p>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        {[
                            {
                                label: 'Messages Today',
                                value: usageData.messagesToday > 1000 ? `${(usageData.messagesToday / 1000).toFixed(1)}K` : usageData.messagesToday,
                                limit: '100K',
                                percent: Math.min((usageData.messagesToday / 100000) * 100, 100)
                            },
                            {
                                label: 'Current Rate',
                                value: `${usageData.rateLimit}/sec`,
                                limit: '100/sec',
                                percent: usageData.rateLimit
                            },
                            {
                                label: 'Bandwidth',
                                value: usageData.bandwidthBytes > 1024 ** 3 ? `${(usageData.bandwidthBytes / (1024 ** 3)).toFixed(1)} GB` : `${(usageData.bandwidthBytes / (1024 ** 2)).toFixed(1)} MB`,
                                limit: '10 GB',
                                percent: Math.min((usageData.bandwidthBytes / (10 * 1024 ** 3)) * 100, 100)
                            },
                            {
                                label: 'Error Rate',
                                value: `${(usageData.errorRate * 100).toFixed(3)}%`,
                                limit: '< 1%',
                                percent: Math.min(usageData.errorRate * 100 * 10, 100)
                            },
                        ].map((metric, i) => (
                            <motion.div
                                key={metric.label}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.1 }}
                            >
                                <GlassCard className="p-6 hover-glow cursor-default h-full">
                                    <p className="text-sm text-muted-foreground mb-2">{metric.label}</p>
                                    <div className="flex items-end gap-2 mb-3">
                                        <span className="text-2xl font-bold text-foreground tracking-tight">{metric.value}</span>
                                        <span className="text-sm text-muted-foreground mb-1">/ {metric.limit}</span>
                                    </div>
                                    <div className="w-full bg-secondary/50 rounded-full h-2">
                                        <div
                                            className={`h-2 rounded-full ${metric.percent > 80 ? 'bg-destructive' : 'bg-primary shadow-[0_0_10px_rgba(var(--primary-rgb),0.3)]'}`}
                                            style={{ width: `${metric.percent}%` }}
                                        />
                                    </div>
                                </GlassCard>
                            </motion.div>
                        ))}
                    </div>

                    {/* Weekly Chart */}
                    <GlassCard className="p-6">
                        <h3 className="text-lg font-semibold text-foreground mb-6">Message Traffic (7 Days)</h3>
                        <div ref={chartContainerRef1} className="h-80 min-h-[320px]">
                            {chart1Ready && !loading && usageData?.weeklyData?.length > 0 && (
                                <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={320} aspect={undefined} debounce={100}>
                                    <AreaChart data={usageData.weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="colorMessagesWeekly" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4} />
                                                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <XAxis
                                            dataKey="day"
                                            stroke="var(--muted-foreground)"
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fontSize: 12 }}
                                            padding={{ left: 10, right: 10 }}
                                        />
                                        <YAxis
                                            stroke="var(--muted-foreground)"
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fontSize: 12 }}
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: 'var(--card)',
                                                border: '1px solid var(--border)',
                                                borderRadius: '1rem',
                                                backdropFilter: 'blur(10px)',
                                                color: 'var(--foreground)',
                                                padding: '12px'
                                            }}
                                            itemStyle={{ color: 'var(--foreground)', fontWeight: 600 }}
                                            cursor={{ stroke: 'rgba(59, 130, 246, 0.2)', strokeWidth: 2 }}
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="messages"
                                            stroke="var(--primary)"
                                            fill="url(#colorMessagesWeekly)"
                                            strokeWidth={3}
                                            animationDuration={1500}
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </GlassCard>

                    {/* Load Heatmap */}
                    <GlassCard className="p-6">
                        <h3 className="text-lg font-semibold text-foreground mb-6">Hourly Load Distribution</h3>
                        <div ref={chartContainerRef2} className="h-64 min-h-[256px]">
                            {chart2Ready && !loading && usageData?.hourlyLoad?.length > 0 && (
                                <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={256} aspect={undefined} debounce={100}>
                                    <BarChart data={usageData.hourlyLoad} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                        <XAxis
                                            dataKey="hour"
                                            stroke="var(--muted-foreground)"
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fontSize: 10 }}
                                            interval={2} // Prevents label crowding
                                        />
                                        <YAxis
                                            stroke="var(--muted-foreground)"
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fontSize: 12 }}
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: 'var(--card)',
                                                border: '1px solid var(--border)',
                                                borderRadius: '1rem',
                                                backdropFilter: 'blur(10px)',
                                                color: 'var(--foreground)',
                                                padding: '12px'
                                            }}
                                            cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }}
                                        />
                                        <Bar
                                            dataKey="load"
                                            fill="var(--primary)"
                                            radius={[6, 6, 0, 0]}
                                            barSize={32}
                                            animationDuration={1000}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </GlassCard>
                </>
            )}

            {/* Rate Limit Warnings */}
            <GlassCard className="p-6">
                <h3 className="text-lg font-semibold text-foreground mb-6">Recent Warnings</h3>
                <div className="space-y-3">
                    {recentLogs.length > 0 ? (
                        recentLogs.map((log, idx) => (
                            <div
                                key={idx}
                                className={`flex items-start gap-3 p-4 rounded-lg border ${log.type === 'error' ? 'bg-red-500/10 border-red-500/30' : 'bg-yellow-500/10 border-yellow-500/30'}`}
                            >
                                <div className={`w-2 h-2 rounded-full mt-2 ${log.type === 'error' ? 'bg-red-500' : 'bg-yellow-500'}`} />
                                <div className="flex-1">
                                    <p className={`font-medium ${log.type === 'error' ? 'text-red-400' : 'text-yellow-400'}`}>{log.event}</p>
                                    <p className={`text-sm ${log.type === 'error' ? 'text-red-400/70' : 'text-yellow-400/70'}`}>{log.time}</p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="py-8 text-center text-muted-foreground border border-dashed border-border rounded-lg">
                            No recent warnings or errors detected.
                        </div>
                    )}
                </div>
            </GlassCard>
        </div>
    );
}
