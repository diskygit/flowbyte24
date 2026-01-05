import { Link } from 'react-router-dom';
import { Fragment } from 'react';
import { ArrowRight, Zap, Shield, Cpu, LayoutDashboard, Database, Activity, Check, Menu, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { Disclosure, Transition } from '@headlessui/react';


const features = [
    {
        icon: Zap,
        title: 'Sub-Millisecond Latency',
        description: 'Fiber-direct connectivity to exchange matching engines for instantaneous data delivery.',
    },
    {
        icon: Shield,
        title: 'Enterprise Security',
        description: 'Bank-grade AES-256 encryption and multi-factor session validation for your data streams.',
    },
    {
        icon: Cpu,
        title: 'Optimized Binary Protocol',
        description: 'Custom binary formats that reduce bandwidth overhead and CPU cycles on your end.',
    },
    {
        icon: Database,
        title: 'Historical Backfill',
        description: 'Access 20+ years of tick data for backtesting your quantitative strategies with precision.',
    },
    {
        icon: LayoutDashboard,
        title: 'Advanced Analytics',
        description: 'Real-time usage monitoring via our dedicated Developer Console.',
    },
    {
        icon: Activity,
        title: '99.999% Uptime',
        description: 'Redundant server clusters across geographically distributed data centers.',
    }
];

const plans = [
    {
        name: 'Basic',
        price: '₹499',
        description: 'NSE Market Access. perfect for beginners.',
        features: ['NSE Equity & F&O', 'Market Depth: 5', 'Real-time WebSocket', 'Community Support'],
        cta: 'Get Started',
    },
    {
        name: 'Pro',
        price: '₹899',
        description: 'NSE + BSE Access. For active traders.',
        features: ['NSE + BSE (All Segments)', 'Market Depth: 5', 'Real-time WebSocket', 'Community Support'],
        cta: 'Choose Pro Plan',
        popular: true
    },
    {
        name: 'Premium',
        price: '₹1499',
        description: 'All Exchanges (NSE + BSE + MCX). Institutional Grade.',
        features: ['NSE + BSE + MCX F&O', 'Market Depth: 5', 'Real-time WebSocket', 'Community Support'],
        cta: 'Go Premium',
    }
];


export default function LandingPage() {
    return (
        <div className="min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-primary/20 selection:text-primary">
            {/* Navigation */}
            <Disclosure as="header" className="fixed top-0 left-0 right-0 z-50 glass-effect border-b border-white/40">
                {({ open }) => (
                    <>
                        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                            <Link to="/" className="flex items-center gap-2 group">
                                <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center p-2 shadow-lg shadow-primary/25 group-hover:scale-105 transition-transform duration-300">
                                    <Zap className="text-white w-full h-full" />
                                </div>
                                <span className="text-xl font-bold tracking-tight text-foreground group-hover:text-primary transition-colors">
                                    MarketData
                                </span>
                            </Link>

                            <nav className="hidden md:flex items-center gap-8">
                                <NavLink href="#features">Features</NavLink>
                                <NavLink href="#pricing">Pricing</NavLink>
                                <NavLink href="/docs">Docs</NavLink>
                                <div className="w-px h-5 bg-border/60" />
                                <NavLink href="/sign-in">Sign In</NavLink>
                                <PrimaryButton to="/sign-up">Get Started</PrimaryButton>
                            </nav>
                            <div className="md:hidden">
                                <Disclosure.Button className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors">
                                    <span className="sr-only">Open main menu</span>
                                    {open ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
                                </Disclosure.Button>
                            </div>
                        </div>

                        <Transition
                            as={Fragment}
                            enter="transition ease-out duration-200"
                            enterFrom="opacity-0 -translate-y-2"
                            enterTo="opacity-100 translate-y-0"
                            leave="transition ease-in duration-150"
                            leaveFrom="opacity-100 translate-y-0"
                            leaveTo="opacity-0 -translate-y-2"
                        >
                            <Disclosure.Panel className="md:hidden border-t border-white/40 glass-effect">
                                <div className="px-6 pt-4 pb-8 space-y-4">
                                    <NavLink href="#features" className="block w-full py-2">Features</NavLink>
                                    <NavLink href="#pricing" className="block w-full py-2">Pricing</NavLink>
                                    <NavLink href="/docs" className="block w-full py-2">Docs</NavLink>
                                    <div className="pt-4 border-t border-border/50 !mt-6">
                                        <NavLink href="/sign-in" className="block w-full !font-semibold py-2">Sign In</NavLink>
                                    </div>
                                    <PrimaryButton to="/sign-up" className="w-full text-center justify-center">Get Started</PrimaryButton>
                                </div>
                            </Disclosure.Panel>
                        </Transition>
                    </>
                )}
            </Disclosure>

            {/* Hero Section */}
            <section className="relative pt-48 pb-32 text-center overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full pointer-events-none -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-background to-background">
                    <div className="absolute top-[10%] left-[20%] w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] mix-blend-multiply opacity-60 animate-pulse-slow" />
                    <div className="absolute top-[20%] right-[20%] w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] mix-blend-multiply opacity-60 animate-pulse-slow [animation-delay:2s]" />
                </div>

                <div className="max-w-5xl mx-auto px-6">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
                    >
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/60 border border-primary/20 text-primary text-xs font-semibold tracking-wide uppercase mb-8 shadow-sm backdrop-blur-sm">
                            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                            Live Market Data v2.0
                        </div>
                        <h1 className="text-6xl md:text-8xl font-bold tracking-tight mb-8 leading-[1.1] selection:bg-primary/10">
                            The Institutional-Grade <br />
                            <span className="bg-gradient-to-r from-primary via-primary to-violet-500 bg-clip-text text-transparent">Real-Time Data API</span>
                        </h1>
                        <p className="text-xl text-muted-foreground/80 max-w-2xl mx-auto mb-12 font-light leading-relaxed">
                            Power your trading algorithms, dashboards, and research with <span className="text-foreground font-medium">ultra-low-latency</span> data feeds directly from the source.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
                            <PrimaryButton to="/sign-up" className="px-8 py-4 text-base min-w-[180px]">
                                <span className="flex items-center justify-center gap-2">Start Building <ArrowRight className="w-4 h-4" /></span>
                            </PrimaryButton>
                            <Link
                                to="/docs"
                                className="px-8 py-4 rounded-xl bg-white text-foreground text-base font-semibold hover:bg-white/80 transition-all border border-border/60 hover:border-primary/20 shadow-sm hover:shadow-md min-w-[180px] flex items-center justify-center gap-2 hover:-translate-y-0.5"
                            >
                                <span className="font-medium">Read Documentation</span>
                            </Link>
                        </div>

                        {/* Tech Specs Micro-Row */}
                        <div className="mt-16 flex flex-wrap justify-center gap-8 md:gap-16 opacity-0 animate-slide-up [animation-delay:0.3s] [animation-fill-mode:forwards]">
                            <div className="text-center">
                                <div className="text-3xl font-mono font-bold text-foreground mb-1 tracking-tighter">&lt;1ms</div>
                                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Latency</div>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl font-mono font-bold text-foreground mb-1 tracking-tighter">99.99%</div>
                                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Uptime</div>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl font-mono font-bold text-foreground mb-1 tracking-tighter">WebSocket</div>
                                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Protocol</div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Feature Grid */}
            <section id="features" className="py-24 relative">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-20">
                        <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">Built for Precision</h2>
                        <p className="text-xl text-muted-foreground/80 max-w-2xl mx-auto font-light">
                            Infrastructure engineered from the ground up to deliver data you can trust, at speeds you can't beat.
                        </p>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8">
                        {features.map((f, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{ delay: i * 0.1, duration: 0.5 }}
                                className="group relative bg-white/50 border border-white/60 hover:border-primary/20 rounded-2xl p-8 transition-all duration-300 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1 backdrop-blur-sm"
                            >
                                <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-white/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                                <div className="w-12 h-12 rounded-xl bg-primary/5 flex items-center justify-center mb-6 group-hover:bg-primary text-primary group-hover:text-white transition-all duration-300 shadow-sm">
                                    <f.icon className="w-6 h-6" />
                                </div>
                                <h3 className="text-xl font-bold mb-3 text-foreground tracking-tight">{f.title}</h3>
                                <p className="text-muted-foreground leading-relaxed">{f.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Pricing Section */}
            <section id="pricing" className="py-24 bg-secondary/50 border-y border-border/50">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-20">
                        <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">Transparent Pricing</h2>
                        <p className="text-xl text-muted-foreground/80 max-w-2xl mx-auto font-light">
                            Instant access for developers. Scalable solutions for institutions.
                        </p>
                    </div>

                    <div className="grid lg:grid-cols-3 gap-8 items-start">
                        {plans.map((p, i) => (
                            <motion.div
                                key={p.name}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{ delay: i * 0.1 }}
                                className={`relative flex flex-col h-full p-8 rounded-2xl transition-all duration-300 ${p.popular
                                    ? 'bg-white border-2 border-primary shadow-2xl shadow-primary/10 -mt-4 lg:-mt-8 mb-4 lg:mb-8 scale-105 z-10'
                                    : 'bg-white/60 border border-black/5 hover:border-primary/20 hover:shadow-xl hover:shadow-primary/5'
                                    }`}
                            >
                                {p.popular && (
                                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-primary text-white text-xs font-bold tracking-wider uppercase shadow-lg shadow-primary/30">
                                        Most Popular
                                    </div>
                                )}
                                <div className="mb-8">
                                    <h3 className="text-2xl font-bold mb-2 tracking-tight">{p.name}</h3>
                                    <p className="text-muted-foreground text-sm font-medium">{p.description}</p>
                                </div>
                                <div className="mb-8 flex items-baseline">
                                    <span className="text-5xl font-mono font-bold tracking-tighter text-foreground">{p.price}</span>
                                    {p.price !== 'Custom' && <span className="text-muted-foreground ml-2 font-medium">/ mo</span>}
                                </div>
                                <ul className="space-y-4 mb-10 flex-1">
                                    {p.features.map(feat => (
                                        <li key={feat} className="flex items-start gap-3 text-sm font-medium text-muted-foreground group">
                                            <div className="mt-0.5 w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 group-hover:bg-green-500 transition-colors">
                                                <Check className="w-3 h-3 text-green-600 group-hover:text-white transition-colors" />
                                            </div>
                                            <span>{feat}</span>
                                        </li>
                                    ))}
                                </ul>
                                <Button
                                    to={p.name === 'Enterprise' ? 'mailto:sales@marketdata.com' : '/sign-up'}
                                    variant={p.popular ? 'primary' : 'outline'}
                                    className="w-full justify-center"
                                >
                                    {p.cta}
                                </Button>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Final CTA */}
            <section className="py-24 relative overflow-hidden">
                <div className="max-w-5xl mx-auto px-6 relative z-10">
                    <div className="bg-white border border-white/60 shadow-2xl shadow-primary/5 rounded-3xl p-12 md:p-16 text-center overflow-hidden relative">
                        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />

                        <h2 className="text-4xl font-bold mb-4 relative z-10 tracking-tight">Ready to integrate?</h2>
                        <p className="text-lg text-muted-foreground mb-10 max-w-xl mx-auto relative z-10">
                            Create a developer account in seconds and get immediate access to your API keys and our real-time data stream.
                        </p>
                        <div className="relative z-10">
                            <PrimaryButton to="/sign-up" className="px-10 py-4 text-lg">
                                <span className="flex items-center gap-2">Create Free Account <ArrowRight className="w-5 h-5" /></span>
                            </PrimaryButton>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-16 border-t border-black/5 bg-white/50">
                <div className="max-w-7xl mx-auto px-6 text-sm">
                    <div className="grid md:grid-cols-4 gap-12 mb-12">
                        <div className="col-span-2">
                            <Link to="/" className="flex items-center gap-2 mb-6 group">
                                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center p-1.5 shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform">
                                    <Zap className="text-white w-full h-full" />
                                </div>
                                <span className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">MarketData</span>
                            </Link>
                            <p className="text-muted-foreground max-w-xs leading-relaxed">
                                Professional-grade market data infrastructure for quantitative traders, fintech developers, and financial institutions.
                            </p>
                        </div>
                        <div>
                            <h4 className="font-bold mb-6 text-foreground tracking-wide uppercase text-xs">Resources</h4>
                            <ul className="space-y-4">
                                <li><NavLink href="/docs">Documentation</NavLink></li>
                                <li><NavLink href="/docs/api">API Reference</NavLink></li>
                                <li><NavLink href="#">System Status</NavLink></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-bold mb-6 text-foreground tracking-wide uppercase text-xs">Company</h4>
                            <ul className="space-y-4">
                                <li><NavLink href="#">About Us</NavLink></li>
                                <li><NavLink href="mailto:contact@marketdata.com">Contact</NavLink></li>
                            </ul>
                        </div>
                    </div>
                    <div className="pt-8 border-t border-black/5 flex flex-col md:flex-row justify-between items-center gap-4 text-muted-foreground font-medium">
                        <p>&copy; {new Date().getFullYear()} MarketData Inc. All rights reserved.</p>
                        <div className="flex items-center gap-8">
                            <NavLink href="#">Terms of Service</NavLink>
                            <NavLink href="#">Privacy Policy</NavLink>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}

// Internal Components aligned with Synaptic Flow

const NavLink = ({ href, children, className = '' }: { href: string; children: React.ReactNode; className?: string }) => (
    <a href={href} className={`text-sm font-medium text-muted-foreground hover:text-primary transition-colors ${className}`}>
        {children}
    </a>
);

interface ButtonProps { to: string; children: React.ReactNode; className?: string; variant?: 'primary' | 'outline' }

const Button = ({ to, children, className = '', variant = 'primary' }: ButtonProps) => {
    const baseClass = "inline-flex items-center rounded-xl font-semibold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2";
    const variants = {
        primary: "bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/30 hover:-translate-y-0.5 py-2.5 px-5",
        outline: "bg-transparent text-foreground border border-black/10 hover:border-primary/50 hover:text-primary hover:bg-primary/5 py-2.5 px-5"
    };

    return (
        <Link to={to} className={`${baseClass} ${variants[variant]} ${className}`}>
            {children}
        </Link>
    );
};

const PrimaryButton = ({ to, children, className = '' }: { to: string; children: React.ReactNode; className?: string }) => (
    <Button to={to} className={className}>{children}</Button>
);
