import { useState } from 'react';
import { GlassCard } from '../../components/GlassCard';
import { StatusBadge } from '../../components/StatusBadge';
import { Copy, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';

export function APIKeys() {
  const [showSecret, setShowSecret] = useState<{ [key: string]: boolean }>({});

  const apiKeys = [
    {
      id: '1',
      name: 'Production Key',
      key: 'pk_live_a1b2c3d4e5f6',
      secret: 'sk_live_x9y8z7w6v5u4',
      status: 'active' as const,
      created: 'Dec 1, 2024',
      lastUsed: '5 min ago',
      ipWhitelist: ['52.12.34.56', '52.12.34.57'],
    },
    {
      id: '2',
      name: 'Development Key',
      key: 'pk_test_g7h8i9j0k1l2',
      secret: 'sk_test_m3n4o5p6q7r8',
      status: 'active' as const,
      created: 'Nov 15, 2024',
      lastUsed: '2 hours ago',
      ipWhitelist: [],
    },
    {
      id: '3',
      name: 'Backup Key',
      key: 'pk_live_s3t4u5v6w7x8',
      secret: 'sk_live_y9z0a1b2c3d4',
      status: 'inactive' as const,
      created: 'Oct 20, 2024',
      lastUsed: '30 days ago',
      ipWhitelist: [],
    },
  ];

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1>API Keys</h1>
          <p className="text-muted-foreground">Manage your API authentication keys</p>
        </div>
        <button className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Create New Key
        </button>
      </div>

      {/* Warning Banner */}
      <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-4 flex items-start gap-3">
        <div className="w-6 h-6 rounded-full bg-destructive/20 flex items-center justify-center flex-shrink-0 mt-0.5">
          ⚠️
        </div>
        <div>
          <p className="font-medium text-destructive-foreground">Important Security Note</p>
          <p className="text-sm text-muted-foreground mt-1">
            API secrets are shown only once. Make sure to save them securely. Never share your secrets publicly.
          </p>
        </div>
      </div>

      {/* API Keys List */}
      <div className="space-y-4">
        {apiKeys.map((apiKey) => (
          <GlassCard key={apiKey.id}>
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="mb-1">{apiKey.name}</h3>
                <StatusBadge
                  status={apiKey.status === 'active' ? 'live' : 'down'}
                  label={apiKey.status}
                />
              </div>
              <button className="p-2 rounded-lg text-destructive hover:bg-destructive/10">
                <Trash2 className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {/* API Key */}
              <div>
                <label className="block text-sm text-muted-foreground mb-1">API Key</label>
                <div className="flex items-center gap-2">
                  <code className="flex-1 px-4 py-2 rounded-lg bg-secondary font-mono text-sm">
                    {apiKey.key}
                  </code>
                  <button
                    onClick={() => copyToClipboard(apiKey.key)}
                    className="p-2 rounded-lg hover:bg-secondary"
                  >
                    <Copy className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Secret Key */}
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Secret Key</label>
                <div className="flex items-center gap-2">
                  <code className="flex-1 px-4 py-2 rounded-lg bg-secondary font-mono text-sm">
                    {showSecret[apiKey.id] ? apiKey.secret : '••••••••••••••••'}
                  </code>
                  <button
                    onClick={() => setShowSecret({ ...showSecret, [apiKey.id]: !showSecret[apiKey.id] })}
                    className="p-2 rounded-lg hover:bg-secondary"
                  >
                    {showSecret[apiKey.id] ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                  <button
                    onClick={() => copyToClipboard(apiKey.secret)}
                    className="p-2 rounded-lg hover:bg-secondary"
                  >
                    <Copy className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Metadata */}
              <div className="grid grid-cols-2 gap-4 pt-3 border-t border-border">
                <div>
                  <p className="text-sm text-muted-foreground">Created</p>
                  <p className="text-sm">{apiKey.created}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Last Used</p>
                  <p className="text-sm">{apiKey.lastUsed}</p>
                </div>
              </div>

              {/* IP Whitelist */}
              {apiKey.ipWhitelist.length > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">IP Whitelist</p>
                  <div className="flex gap-2 flex-wrap">
                    {apiKey.ipWhitelist.map((ip) => (
                      <span key={ip} className="px-3 py-1 rounded-full bg-secondary text-sm font-mono">
                        {ip}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
