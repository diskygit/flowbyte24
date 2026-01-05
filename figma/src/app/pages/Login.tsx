import { Link } from 'react-router-dom';
import { GlassCard } from '../components/GlassCard';

export function Login() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <GlassCard glow className="w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-2">Welcome Back</h1>
        <p className="text-center text-muted-foreground mb-8">
          Sign in to access your dashboard
        </p>

        <div className="space-y-4">
          <div>
            <label className="block mb-2">Email</label>
            <input
              type="email"
              className="w-full px-4 py-3 rounded-lg bg-input-background border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block mb-2">Password</label>
            <input
              type="password"
              className="w-full px-4 py-3 rounded-lg bg-input-background border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="••••••••"
            />
          </div>

          <Link
            to="/dashboard"
            className="block w-full py-3 rounded-lg bg-primary text-primary-foreground text-center hover:bg-primary/90 transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)]"
          >
            Sign In
          </Link>

          <p className="text-center text-sm text-muted-foreground">
            Don't have an account?{' '}
            <Link to="/pricing" className="text-primary hover:underline">
              Start free trial
            </Link>
          </p>
        </div>
      </GlassCard>
    </div>
  );
}
