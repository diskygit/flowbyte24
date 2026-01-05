import { useState, useEffect } from 'react';
import { GlassCard } from '../../components/GlassCard';
import { Search, Download, Filter, Loader2 } from 'lucide-react';
import { useApi } from '../../services/api';

export default function LogsPage() {
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const { getLogs } = useApi();

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                const data = await getLogs();
                setLogs(data);
            } catch (err) {
                console.error('Failed to fetch logs:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchLogs();
    }, []);

    const handleExport = () => {
        const headers = 'Time,Type,Event,IP\n';
        const rows = logs.map(l => `${l.created_at},${l.type},"${l.event}",${l.ip_address || ''}`).join('\n');
        const blob = new Blob([headers + rows], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `flowbyte_logs_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
    };

    const typeColors = {
        info: 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
        success: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
        warning: 'text-yellow-600 dark:text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
        error: 'text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/20',
    };

    const filteredLogs = logs.filter(log => {
        if (filter !== 'all' && log.type !== filter) return false;
        if (search && !log.event.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
    });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">Logs & Activity</h1>
                    <p className="text-muted-foreground mt-1 text-sm">Monitor API activity and errors</p>
                </div>
                <button
                    onClick={handleExport}
                    className="px-4 py-2 rounded-lg bg-secondary hover:bg-secondary/80 flex items-center gap-2 text-foreground border border-border transition-colors shadow-sm"
                >
                    <Download className="w-5 h-5" />
                    Export Logs
                </button>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <GlassCard className="p-6">
                    <label className="block mb-2 text-sm text-muted-foreground">Search</label>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search events..."
                            className="w-full pl-10 pr-4 py-3 rounded-lg bg-secondary/50 border border-border text-foreground focus:border-primary focus:outline-none placeholder:text-muted-foreground"
                        />
                    </div>
                </GlassCard>

                <GlassCard className="p-6">
                    <label className="block mb-2 text-sm text-muted-foreground">Filter by Type</label>
                    <div className="relative">
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 rounded-lg bg-secondary/50 border border-border text-foreground focus:border-primary focus:outline-none appearance-none"
                        >
                            <option value="all" className="bg-card">All Types</option>
                            <option value="info" className="bg-card">Info</option>
                            <option value="success" className="bg-card">Success</option>
                            <option value="warning" className="bg-card">Warning</option>
                            <option value="error" className="bg-card">Error</option>
                        </select>
                    </div>
                </GlassCard>
            </div>

            {/* Logs Table */}
            <GlassCard className="p-6">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                        <Loader2 className="w-10 h-10 text-primary animate-spin" />
                        <p className="text-slate-400">Fetching activity logs...</p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {filteredLogs.map((log, idx) => (
                            <div
                                key={idx}
                                className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/30 transition-colors"
                            >
                                <span className="font-mono text-sm text-muted-foreground w-24 pt-1">
                                    {new Date(log.created_at).toLocaleTimeString([], { hour12: false })}
                                </span>
                                <span className={`px-2.5 py-0.5 rounded-full border text-xs font-medium uppercase tracking-wider ${typeColors[log.type as keyof typeof typeColors] || typeColors.info}`}>
                                    {log.type}
                                </span>
                                <div className="flex-1">
                                    <p className="text-foreground">{log.event}</p>
                                    <div className="flex gap-4 mt-1">
                                        {log.ip_address && <span className="text-xs text-muted-foreground font-mono">IP: <span className="text-muted-foreground">{log.ip_address}</span></span>}
                                        {log.metadata?.key_id && <span className="text-xs text-muted-foreground font-mono">Key: <span className="text-muted-foreground">{log.metadata.key_id}</span></span>}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {filteredLogs.length === 0 && (
                    <div className="text-center py-12 text-slate-500">
                        <p>No logs found matching your filters</p>
                    </div>
                )}
            </GlassCard>
        </div>
    );
}
