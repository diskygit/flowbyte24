import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Loader2, AlertCircle, ArrowRight, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

export default function SignInPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    const handleSignIn = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const { error: authError } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (authError) throw authError;
            navigate('/dashboard');
        } catch (err: any) {
            setError(err.message || 'Failed to sign in. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full lg:grid lg:grid-cols-2">
            <div className="flex flex-col items-center justify-center bg-secondary p-12 text-center border-b lg:border-r lg:border-b-0 border-border">
                 <Link to="/" className="flex items-center gap-3 mb-8">
                    <div className="w-12 h-12 rounded-lg bg-primary flex items-center justify-center p-2 shadow-lg shadow-primary/30">
                        <Zap className="text-white w-full h-full" />
                    </div>
                    <span className="text-3xl font-bold tracking-tight text-foreground">
                        MarketData
                    </span>
                </Link>
                <h1 className="text-3xl font-bold text-foreground mt-4">
                    Access the Speed of the Market
                </h1>
                <p className="text-muted-foreground mt-2 max-w-sm">
                    The institutional-grade platform for developers and quantitative traders.
                </p>
                 <div className="mt-16 w-full max-w-md h-64 bg-background/20 rounded-2xl border border-border/50 relative overflow-hidden">
                     <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-primary/10 rounded-full blur-[100px]" />
                 </div>
            </div>
            <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
                <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-md space-y-8"
                >
                    <div>
                        <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-foreground">
                            Welcome Back
                        </h2>
                        <p className="mt-2 text-center text-sm text-muted-foreground">
                            Or{' '}
                            <Link to="/sign-up" className="font-medium text-primary hover:text-primary/90">
                                create a new account
                            </Link>
                        </p>
                    </div>

                    {error && (
                        <div className="p-3 rounded-md bg-destructive/10 border border-destructive/20 flex items-center gap-3 text-sm text-destructive">
                            <AlertCircle className="w-5 h-5 flex-shrink-0" />
                            <p>{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSignIn} className="space-y-6">
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-muted-foreground mb-1">
                                Email address
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                <input
                                    id="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-transparent border border-input rounded-md py-3 pl-10 pr-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
                                    placeholder="you@example.com"
                                />
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between items-baseline mb-1">
                                <label htmlFor="password" className="block text-sm font-medium text-muted-foreground">
                                    Password
                                </label>
                                <Link to="/forgot-password" className="text-xs font-medium text-primary hover:text-primary/90">
                                    Forgot password?
                                </Link>
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                <input
                                    id="password"
                                    type="password"
                                    autoComplete="current-password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-transparent border border-input rounded-md py-3 pl-10 pr-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3 px-4 rounded-md transition-all shadow-md shadow-primary/20 flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                                <>
                                    Sign In
                                    <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    </form>
                </motion.div>
            </div>
        </div>
    );
}

