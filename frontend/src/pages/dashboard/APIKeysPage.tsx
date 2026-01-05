import { useEffect, useState, Fragment } from 'react';
import { useApi } from '../../services/api';
import { Copy, Plus, Trash2, Loader2, Key as KeyIcon, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';

// Reusable components for consistency
const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
    <div className={`bg-card border border-border rounded-xl shadow-sm ${className}`}>
        {children}
    </div>
);

const Button = ({ children, onClick, disabled = false, variant = 'primary', className = '' }: { children: React.ReactNode, onClick: () => void, disabled?: boolean, variant?: 'primary' | 'danger' | 'ghost', className?: string }) => {
    const baseClasses = "px-4 py-2 rounded-md flex items-center gap-2 transition-all text-sm font-semibold disabled:opacity-50";
    const variantClasses = {
        primary: "bg-primary hover:bg-primary/90 text-primary-foreground shadow-md shadow-primary/20",
        danger: "bg-destructive hover:bg-destructive/90 text-destructive-foreground",
        ghost: "hover:bg-secondary text-muted-foreground hover:text-foreground"
    };
    return (
        <button onClick={onClick} disabled={disabled} className={`${baseClasses} ${variantClasses[variant]} ${className}`}>
            {children}
        </button>
    );
};


export default function APIKeysPage() {
    const api = useApi();
    const [apiKeys, setApiKeys] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [visibleSecrets, setVisibleSecrets] = useState<{ [key: string]: boolean }>({});

    const fetchKeys = async () => {
        setLoading(true);
        try {
            const keys = await api.listApiKeys();
            setApiKeys(keys);
        } catch (error) {
            console.error('Error fetching API keys:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchKeys();
    }, []);

    const handleCreateKey = async () => {
        const label = prompt('Enter a label for this new key (e.g., "My Trading Bot"):');
        if (!label) return;

        setCreating(true);
        try {
            const newKey = await api.createApiKey(label);
            alert(`Key Created!\n\nKey ID: ${newKey.key_id}\nSecret: ${newKey.api_secret}\n\nThis is the only time you will see the secret. Please save it securely.`);
            await fetchKeys();
        } catch (error) {
            alert('Failed to create key. Please try again.');
        } finally {
            setCreating(false);
        }
    };

    const handleDeleteKey = async (id: string) => {
        if (!confirm('Are you sure you want to permanently delete this API key? This action cannot be undone.')) return;
        try {
            await api.deleteApiKey(id);
            await fetchKeys();
        } catch (error) {
            alert('Failed to delete key.');
        }
    };

    const copyToClipboard = (text: string) => {
        if (!text) return;
        navigator.clipboard.writeText(text);
        // Add a toast notification here in a real app
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">API Keys</h1>
                    <p className="text-muted-foreground mt-1">Manage your API keys to access the MarketData feed.</p>
                </div>
                <Button onClick={handleCreateKey} disabled={creating}>
                    {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                    Create New Key
                </Button>
            </div>

            <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4 flex items-start gap-4 text-destructive-foreground">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-destructive" />
                <div>
                    <p className="font-semibold text-sm text-destructive">Important Security Note</p>
                    <p className="text-xs text-destructive/80 mt-1">
                        Your API secret is only shown once upon creation. Store it securely, as it cannot be recovered.
                    </p>
                </div>
            </div>

            {loading ? (
                 <div className="h-full flex items-center justify-center pt-20">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                 </div>
            ) : apiKeys.length === 0 ? (
                <Card className="p-12 flex flex-col items-center justify-center text-center mt-10">
                    <KeyIcon className="w-12 h-12 text-muted-foreground/50 mb-4" />
                    <h3 className="text-xl font-semibold text-foreground">No API Keys Found</h3>
                    <p className="text-sm text-muted-foreground mt-2 max-w-sm">
                        Create your first API key to start connecting your application to the real-time market data feed.
                    </p>
                </Card>
            ) : (
                <div className="space-y-6">
                    {apiKeys.map((apiKey) => (
                        <motion.div
                            key={apiKey.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <Card>
                                <div className="p-6 flex items-start justify-between border-b border-border">
                                    <div>
                                        <h3 className="text-lg font-semibold text-foreground">{apiKey.label}</h3>
                                        <div className="mt-2 text-xs font-mono text-muted-foreground bg-secondary px-2 py-1 rounded-md inline-block">
                                            {apiKey.key_prefix}
                                        </div>
                                    </div>
                                    <Button onClick={() => handleDeleteKey(apiKey.id)} variant="ghost" className="text-destructive/70 hover:text-destructive">
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                                <div className="p-6 space-y-5">
                                    <div>
                                        <label className="block text-xs font-medium text-muted-foreground mb-1.5 uppercase tracking-wider">API Key (ID)</label>
                                        <div className="flex items-center gap-2">
                                            <code className="flex-1 px-3 py-2 rounded-md bg-secondary border border-border font-mono text-sm text-foreground break-all">
                                                {apiKey.id}
                                            </code>
                                            <Button onClick={() => copyToClipboard(apiKey.id)} variant="ghost"><Copy className="w-4 h-4" /></Button>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-muted-foreground mb-1.5 uppercase tracking-wider">API Secret</label>
                                        <div className="flex items-center gap-2">
                                            <div className="flex-1 px-3 py-2 rounded-md bg-secondary border border-border font-mono text-sm text-foreground flex items-center justify-between">
                                                <span className="truncate">
                                                    {visibleSecrets[apiKey.id] ? (apiKey.api_secret || "Not available") : '••••••••••••••••••••••••••••••'}
                                                </span>
                                            </div>
                                            <Button onClick={() => setVisibleSecrets(p => ({ ...p, [apiKey.id]: !p[apiKey.id] }))} variant="ghost">
                                                {visibleSecrets[apiKey.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                            </Button>
                                            <Button onClick={() => copyToClipboard(apiKey.api_secret)} disabled={!apiKey.api_secret || !visibleSecrets[apiKey.id]} variant="ghost">
                                                <Copy className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                                <div className="p-6 border-t border-border grid grid-cols-2 gap-4 bg-secondary/50">
                                     <div>
                                        <p className="text-xs text-muted-foreground mb-1">Created</p>
                                        <p className="text-sm font-medium text-foreground">{new Date(apiKey.created_at).toLocaleDateString()}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground mb-1">Last Used</p>
                                        <p className="text-sm font-medium text-foreground">{apiKey.last_used_at ? new Date(apiKey.last_used_at).toLocaleDateString() : 'Never'}</p>
                                    </div>
                                </div>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
}

