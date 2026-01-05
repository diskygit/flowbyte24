import { Link } from 'react-router-dom';
import { ArrowRight, Zap, Shield, Globe } from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { motion } from 'motion/react';

export function Landing() {
  const features = [
    {
      icon: Zap,
      title: 'Low Latency',
      description: 'Sub-millisecond data delivery for time-critical trading',
    },
    {
      icon: Shield,
      title: 'Reliable',
      description: '99.99% uptime SLA with redundant infrastructure',
    },
    {
      icon: Globe,
      title: 'Multi-Exchange',
      description: 'Access to multiple exchanges through a single API',
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 backdrop-blur-sm bg-background/80 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            MarketData
          </h1>
          <div className="flex gap-4">
            <Link
              to="/pricing"
              className="px-4 py-2 text-foreground hover:text-primary transition-colors"
            >
              Pricing
            </Link>
            <Link
              to="/login"
              className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <h1 className="text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
            Enterprise-Grade<br />Real-Time Market Data
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Reliable, real-time market data with sub-millisecond latency.
            Multi-exchange coverage for institutional trading.
          </p>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-[0_0_30px_rgba(59,130,246,0.3)]"
          >
            Start Free Trial
            <ArrowRight className="w-5 h-5" />
          </Link>
        </motion.div>

        {/* Mock ticker animation */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="mt-16 overflow-hidden"
        >
          <GlassCard glow className="font-mono text-sm">
            <div className="flex gap-8 animate-[scroll_20s_linear_infinite]">
              {['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA'].map((symbol) => (
                <div key={symbol} className="flex items-center gap-4 min-w-max">
                  <span className="text-foreground">{symbol}</span>
                  <span className="text-green-400">+{(Math.random() * 2).toFixed(2)}%</span>
                  <span className="text-muted-foreground">${(Math.random() * 1000).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </motion.div>
      </section>

      {/* Architecture */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <h2 className="text-4xl font-bold text-center mb-16">Simple Architecture</h2>
        <div className="flex items-center justify-center gap-8">
          <GlassCard className="text-center">
            <Globe className="w-12 h-12 mx-auto mb-4 text-primary" />
            <p>Exchanges</p>
          </GlassCard>
          <ArrowRight className="w-8 h-8 text-primary" />
          <GlassCard glow className="text-center">
            <Zap className="w-12 h-12 mx-auto mb-4 text-accent" />
            <p>Manager</p>
          </GlassCard>
          <ArrowRight className="w-8 h-8 text-primary" />
          <GlassCard className="text-center">
            <Shield className="w-12 h-12 mx-auto mb-4 text-primary" />
            <p>Your App</p>
          </GlassCard>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <h2 className="text-4xl font-bold text-center mb-16">Why Choose Us</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <GlassCard key={feature.title} className="text-center">
                <Icon className="w-12 h-12 mx-auto mb-4 text-primary" />
                <h3 className="mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 mt-24">
        <div className="max-w-7xl mx-auto px-6 py-12 text-center text-muted-foreground">
          <p>© 2024 MarketData. Enterprise-grade real-time data.</p>
        </div>
      </footer>
    </div>
  );
}
