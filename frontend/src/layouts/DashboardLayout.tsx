import { Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { Fragment } from 'react';
import { Menu, Transition } from '@headlessui/react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sidebar } from '../components/Sidebar';
import { NotificationCenter } from '../components/NotificationCenter';
import { Search, LogOut, Settings, CreditCard, ChevronsUpDown } from 'lucide-react';
import { useSupabaseAuth } from '../hooks/useSupabaseAuth';
import { supabase } from '../lib/supabase';
import { useEffect, useState } from 'react';
import { useApi } from '../services/api';

const pageVariants = {
    initial: {
        opacity: 0,
        y: 20,
    },
    in: {
        opacity: 1,
        y: 0,
    },
    out: {
        opacity: 0,
        y: -20,
    },
};

const pageTransition: any = {
    type: 'tween',
    ease: 'anticipate',
    duration: 0.4,
};

export default function DashboardLayout() {
    const { user } = useSupabaseAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const api = useApi();
    const [isAdmin, setIsAdmin] = useState(false);
    const [plan, setPlan] = useState('Free');

    useEffect(() => {
        const initUser = async () => {
            if (!user) return;
            try {
                console.log(`[Dashboard] Checking status for: ${user.email}`);
                const stats = await api.getStats();
                setIsAdmin(stats.isAdmin);
                setPlan(stats.activePlan);

                if (stats.activePlan === 'Free') {
                    console.log('[Dashboard] Initializing new account...');
                    await api.initTrial();

                    // Re-fetch everything to ensure UI is perfectly synced
                    const refreshed = await api.getStats();
                    setPlan(refreshed.activePlan);
                    setIsAdmin(refreshed.isAdmin);
                    console.log('[Dashboard] Account initialized successfully.');
                }
            } catch (err) {
                console.error('[Dashboard] Status check failed:', err);
            }
        };

        initUser();
    }, [user?.id]); // Stability: use user?.id

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/');
    };

    return (
        <div className="h-screen flex bg-background text-foreground font-sans overflow-hidden">
            <Sidebar isAdmin={isAdmin} />

            <div className="flex-1 flex flex-col min-w-0 bg-background relative">
                {/* Top Bar */}
                <header className="h-16 border-b border-border flex items-center justify-between px-6 bg-background/90 backdrop-blur-sm sticky top-0 z-30">
                    {/* Search Bar */}
                    <div className="flex-1">
                        <div className="relative w-96 hidden md:block">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <input
                                type="search"
                                placeholder="Search features, docs, and more..."
                                className="w-full px-4 py-2 pl-10 rounded-md bg-transparent border border-border text-sm focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-muted-foreground"
                            />
                        </div>
                    </div>

                    {/* Action Icons & User Menu */}
                    <div className="flex items-center gap-2">
                        <NotificationCenter />

                        <div className="w-px h-6 bg-border mx-2" />

                        <Menu as="div" className="relative">
                            <Menu.Button className="flex items-center gap-3 px-2 py-1.5 rounded-md hover:bg-secondary transition-colors">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center text-primary-foreground text-xs font-bold shadow-md shadow-primary/30">
                                    {user?.email?.[0].toUpperCase() || 'U'}
                                </div>
                                <div className="hidden md:block text-left">
                                    <p className="text-sm font-semibold text-foreground truncate max-w-[120px]">
                                        {user?.email?.split('@')[0]}
                                    </p>
                                    <p className="text-xs text-muted-foreground">{plan} Account</p>
                                </div>
                                <ChevronsUpDown className="w-4 h-4 text-muted-foreground hidden md:block" />
                            </Menu.Button>
                            <Transition
                                as={Fragment}
                                enter="transition ease-out duration-100"
                                enterFrom="transform opacity-0 scale-95"
                                enterTo="transform opacity-100 scale-100"
                                leave="transition ease-in duration-75"
                                leaveFrom="transform opacity-100 scale-100"
                                leaveTo="transform opacity-0 scale-95"
                            >
                                <Menu.Items className="absolute right-0 mt-2 w-56 origin-top-right divide-y divide-border rounded-md bg-card shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                                    <div className="px-1 py-1 ">
                                        <Menu.Item>
                                            {({ active }) => (
                                                <Link to="/dashboard/settings" className={`${active ? 'bg-secondary text-foreground' : 'text-muted-foreground'} group flex w-full items-center rounded-md px-2 py-2 text-sm`}>
                                                    <Settings className="mr-2 h-4 w-4" />
                                                    Settings
                                                </Link>
                                            )}
                                        </Menu.Item>
                                        <Menu.Item>
                                            {({ active }) => (
                                                <Link to="/dashboard/billing" className={`${active ? 'bg-secondary text-foreground' : 'text-muted-foreground'} group flex w-full items-center rounded-md px-2 py-2 text-sm`}>
                                                    <CreditCard className="mr-2 h-4 w-4" />
                                                    Billing
                                                </Link>
                                            )}
                                        </Menu.Item>
                                    </div>
                                    <div className="px-1 py-1">
                                        <Menu.Item>
                                            {({ active }) => (
                                                <button onClick={handleLogout} className={`${active ? 'bg-destructive/10 text-destructive' : 'text-muted-foreground'} group flex w-full items-center rounded-md px-2 py-2 text-sm`}>
                                                    <LogOut className="mr-2 h-4 w-4" />
                                                    Logout
                                                </button>
                                            )}
                                        </Menu.Item>
                                    </div>
                                </Menu.Items>
                            </Transition>
                        </Menu>
                    </div>
                </header>

                {/* Main Content */}
                <AnimatePresence mode="wait">
                    <motion.main
                        key={location.pathname}
                        variants={pageVariants}
                        initial="initial"
                        animate="in"
                        exit="out"
                        transition={pageTransition}
                        className="flex-1 overflow-y-auto p-10 relative z-10 custom-scrollbar"
                    >
                        <Outlet />
                    </motion.main>
                </AnimatePresence>

                {/* Background Gradients */}
                <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
                    <div className="absolute top-[-10%] right-[-5%] w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px]" />
                    <div className="absolute bottom-[-10%] left-[-5%] w-[300px] h-[300px] bg-accent/5 rounded-full blur-[80px]" />
                </div>
            </div>
        </div>
    );
}
