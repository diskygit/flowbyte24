import { Link, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    CreditCard,
    Key,
    Eye,
    Terminal,
    BarChart3,
    Activity,
    DollarSign,
    Settings,
    Rocket,
    Shield
} from 'lucide-react';

const navigation = [
    { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Live Preview', path: '/dashboard/live', icon: Eye },
    { name: 'Playground', path: '/dashboard/playground', icon: Terminal },
    { name: 'API Keys', path: '/dashboard/keys', icon: Key },
    { name: 'Usage', path: '/dashboard/usage', icon: BarChart3 },
    { name: 'Logs', path: '/dashboard/logs', icon: Activity },
    { name: 'Plans', path: '/dashboard/plans', icon: CreditCard },
    { name: 'Billing', path: '/dashboard/billing', icon: DollarSign },
    { name: 'Settings', path: '/dashboard/settings', icon: Settings },

    // Admin Link
    { name: 'Admin Panel', path: '/admin', icon: Shield },
];

export function Sidebar({ isAdmin = false }: { isAdmin?: boolean }) {
    const location = useLocation();

    // Filter navigation based on admin status
    const filteredNavigation = navigation.filter(item => {
        if (item.path.includes('/admin')) return isAdmin;
        return true;
    });

    return (
        <aside className="h-full w-64 bg-sidebar border-r border-sidebar-border flex-col hidden md:flex">
            {/* App Branding Header */}
            <div className="h-16 flex items-center px-6 border-b border-sidebar-border">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-gradient-to-r from-primary to-accent rounded-lg">
                        <Rocket className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <h2 className="text-lg font-bold text-foreground">
                        FlowByte24
                    </h2>
                </div>
            </div>

            {/* Navigation Links */}
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                {filteredNavigation.map((item) => {
                    const Icon = item.icon;
                    // Precise active state check
                    const isActive = location.pathname === item.path ||
                        (location.pathname.startsWith(item.path) && item.path !== '/dashboard');

                    return (
                        <Link
                            key={item.name}
                            to={item.path}
                            className={`
                                flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-200
                                ${isActive
                                    ? 'text-primary bg-primary/10'
                                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                                }
                            `}
                        >
                            <Icon className="w-5 h-5" />
                            <span>{item.name}</span>
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
}
