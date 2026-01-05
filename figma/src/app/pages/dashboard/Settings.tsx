import { GlassCard } from '../../components/GlassCard';
import { User, Lock, Bell, Webhook } from 'lucide-react';

export function Settings() {
  return (
    <div className="space-y-6">
      <div>
        <h1>Settings</h1>
        <p className="text-muted-foreground">Manage your account and preferences</p>
      </div>

      {/* Profile */}
      <GlassCard>
        <div className="flex items-center gap-3 mb-6">
          <User className="w-6 h-6 text-primary" />
          <h3>Profile</h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block mb-2">Email</label>
            <input
              type="email"
              defaultValue="user@example.com"
              className="w-full px-4 py-3 rounded-lg bg-input-background border border-border focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block mb-2">Company Name</label>
            <input
              type="text"
              defaultValue="Acme Trading Corp"
              className="w-full px-4 py-3 rounded-lg bg-input-background border border-border focus:border-primary focus:outline-none"
            />
          </div>
          <button className="px-6 py-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90">
            Save Changes
          </button>
        </div>
      </GlassCard>

      {/* Security */}
      <GlassCard>
        <div className="flex items-center gap-3 mb-6">
          <Lock className="w-6 h-6 text-primary" />
          <h3>Security</h3>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-lg bg-secondary">
            <div>
              <p className="font-medium">Two-Factor Authentication</p>
              <p className="text-sm text-muted-foreground">Add an extra layer of security</p>
            </div>
            <button className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90">
              Enable
            </button>
          </div>

          <div>
            <label className="block mb-2">Current Password</label>
            <input
              type="password"
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-lg bg-input-background border border-border focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block mb-2">New Password</label>
            <input
              type="password"
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-lg bg-input-background border border-border focus:border-primary focus:outline-none"
            />
          </div>
          <button className="px-6 py-3 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80">
            Update Password
          </button>
        </div>
      </GlassCard>

      {/* Notifications */}
      <GlassCard>
        <div className="flex items-center gap-3 mb-6">
          <Bell className="w-6 h-6 text-primary" />
          <h3>Notifications</h3>
        </div>

        <div className="space-y-3">
          {[
            { label: 'Email alerts for rate limit warnings', checked: true },
            { label: 'System maintenance notifications', checked: true },
            { label: 'Monthly usage reports', checked: false },
            { label: 'Security alerts', checked: true },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3">
              <input type="checkbox" defaultChecked={item.checked} className="w-4 h-4" />
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Webhooks */}
      <GlassCard>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Webhook className="w-6 h-6 text-primary" />
            <h3>Webhooks</h3>
          </div>
          <button className="px-4 py-2 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80">
            Add Webhook
          </button>
        </div>

        <div className="text-center py-8 text-muted-foreground">
          <Webhook className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No webhooks configured</p>
          <p className="text-sm">Get notified about important events via HTTP callbacks</p>
        </div>
      </GlassCard>
    </div>
  );
}
