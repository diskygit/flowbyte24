import { useState, useEffect } from 'react';
import { Activity, Search, Filter, Database, Clock, Terminal } from 'lucide-react';
import { useApi } from '../../services/api';

export default function AdminLogsPage() {
    const api = useApi();
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    const fetchLogs = async () => {
        try {
            const data = await api.getAdminLogs();
            setLogs(data);
        } catch (err) {
            console.error('Failed to fetch admin logs:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
        const interval = setInterval(fetchLogs, 15000);
        return () => clearInterval(interval);
    }, []);

    const filteredLogs = logs.filter(log => {
        if (filter === 'sales_inquiry') {
            return log.event === 'New Enterprise Sales Inquiry';
        }
        const matchesFilter = filter === 'all' || log.type === filter;
        const matchesSearch = log.event.toLowerCase().includes(searchTerm.toLowerCase()) ||
            log.user_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (log.user_email && log.user_email.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (log.user_name && log.user_name.toLowerCase().includes(searchTerm.toLowerCase()));
        return matchesFilter && matchesSearch;
    });

    const getTypeColor = (type: string, event?: string) => {
        if (event === 'New Enterprise Sales Inquiry') return 'text-violet-500 bg-violet-500/10';
        switch (type) {
            case 'error': return 'text-red-500 bg-red-500/10';
            case 'warning': return 'text-yellow-500 bg-yellow-500/10';
            case 'success': return 'text-emerald-500 bg-emerald-500/10';
            case 'sales_inquiry': return 'text-violet-500 bg-violet-500/10';
            default: return 'text-blue-500 bg-blue-500/10';
        }
    };

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Global Audit Logs</h1>
                    <p className="text-slate-600 font-medium mt-1 text-lg">Cross-user activity monitoring.</p>
                </div>
                <button
                    onClick={fetchLogs}
                    className="p-2 rounded-md hover:bg-secondary border border-border transition-colors"
                >
                    <Terminal className="w-5 h-5" />
                </button>
            </div>

            <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 flex items-center gap-4 bg-card border border-border p-2 rounded-xl">
                    <Search className="w-5 h-5 text-slate-500 ml-2" />
                    <input
                        type="text"
                        placeholder="Search by User, Email, ID or Event..."
                        className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-2 placeholder:text-slate-500 text-slate-900 font-bold"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex items-center gap-2 bg-card border border-border p-2 rounded-xl min-w-[200px]">
                    <Filter className="w-5 h-5 text-slate-500 ml-2" />
                    <select
                        className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-2 appearance-none font-medium text-slate-700"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                    >
                        <option value="all">All Types</option>
                        <option value="info">Info</option>
                        <option value="warning">Warning</option>
                        <option value="error">Error</option>
                        <option value="success">Success</option>
                        <option value="sales_inquiry">Sales Inquiries</option>
                    </select>
                </div>
            </div>

            <div className="space-y-4">
                {loading && logs.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">Fetching logs...</div>
                ) : filteredLogs.length > 0 ? (
                    filteredLogs.map((log) => (
                        <div key={log.id} className="bg-card border border-border rounded-xl p-4 flex gap-6 items-start hover:border-primary/30 transition-colors">
                            <div className={`p-2 rounded-lg ${getTypeColor(log.type, log.event)}`}>
                                <Activity className="w-5 h-5" />
                            </div>
                            <div className="flex-1 space-y-2">
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-3">
                                        <h4 className="font-bold text-slate-900">{log.event}</h4>
                                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border border-border/50 ${getTypeColor(log.type, log.event)}`}>
                                            {log.event === 'New Enterprise Sales Inquiry' ? 'SALES_INQUIRY' : log.type}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-secondary/50 px-2 py-0.5 rounded-full border border-border">
                                        <Clock className="w-3 h-3" />
                                        {new Date(log.created_at).toLocaleString()}
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-4 items-center mt-1">
                                    <div className="flex items-start gap-2 text-xs text-slate-600 font-medium">
                                        <Database className="w-3.5 h-3.5 mt-1 text-slate-400" />
                                        <div className="flex flex-col">
                                            {log.user_name && <span className="text-slate-900 font-bold text-[13px] leading-tight">{log.user_name}</span>}
                                            <span className={`${log.user_name ? 'text-slate-600 font-medium' : 'text-slate-900 font-bold text-[13px]'} leading-tight`}>
                                                {log.user_email || 'Unknown Email'}
                                            </span>
                                            <span className="flex items-center gap-1 mt-0.5 opacity-75">
                                                <span className="text-[10px] uppercase font-bold tracking-wider">ID:</span>
                                                <code className="bg-secondary px-1 py-px rounded text-[10px] font-mono">{log.user_id}</code>
                                            </span>
                                        </div>
                                    </div>
                                    {log.ip_address && (
                                        <div className="flex items-center gap-1.5 text-xs text-slate-600">
                                            <Activity className="w-3.5 h-3.5" />
                                            IP: <span className="text-[10px]">{log.ip_address}</span>
                                        </div>
                                    )}
                                </div>
                                {log.metadata && Object.keys(log.metadata).length > 0 && (
                                    <div className="mt-2 p-2 bg-secondary/30 rounded border border-border/50">
                                        <pre className="text-[11px] text-slate-700 font-mono font-medium overflow-x-auto">
                                            {JSON.stringify(log.metadata, null, 2)}
                                        </pre>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="bg-card border border-border rounded-xl p-12 text-center text-muted-foreground italic">
                        No audit logs found matching your criteria.
                        {filter !== 'all' && <p className="mt-2 text-xs text-slate-400">Current Filter: {filter}</p>}
                    </div>
                )}
            </div>
        </div>
    );
}
