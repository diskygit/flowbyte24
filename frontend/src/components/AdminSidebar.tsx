import { Link, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    Activity,
    Shield,
    ArrowLeft
} from 'lucide-react';

const navigation = [
    { name: 'System Overview', path: '/admin', icon: LayoutDashboard },
    { name: 'Manage Users', path: '/admin/users', icon: Shield },
    { name: 'System Logs', path: '/admin/logs', icon: Activity },
];

export function AdminSidebar() {
    const location = useLocation();

    return (
        <aside className="h-full w-64 bg-slate-900 border-r border-slate-800 flex flex-col hidden md:flex text-slate-100">
            {/* Admin Header */}
            <div className="h-16 flex items-center px-6 border-b border-slate-800 bg-slate-950/50">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-red-600 rounded-lg">
                        <Shield className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold tracking-tight text-white">Admin Panel</h2>
                        <p className="text-[10px] text-slate-300 font-bold font-mono uppercase tracking-wider">Restricted Access</p>
                    </div>
                </div>
            </div>

            {/* Navigation Links */}
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                {navigation.map((item) => {
                    const Icon = item.icon;
                    // Precise active state check
                    const isActive = location.pathname === item.path;

                    return (
                        <Link
                            key={item.name}
                            to={item.path}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 group relative overflow-hidden ${isActive
                                ? 'bg-red-900/40 text-white shadow-sm border border-red-500/30'
                                : 'text-slate-300 hover:text-white hover:bg-slate-800'
                                }`}
                        >
                            {isActive && (
                                <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-600 rounded-l-lg animate-in fade-in zoom-in duration-300" />
                            )}
                            <Icon className={`w-5 h-5 transition-transform duration-300 ${isActive ? 'scale-105 text-red-500' : 'group-hover:text-slate-300'}`} />
                            <span className="relative z-10">{item.name}</span>
                        </Link>
                    );
                })}
            </nav>

            {/* Footer / Back to App */}
            <div className="p-4 border-t border-slate-800 bg-slate-950/30">
                <Link
                    to="/dashboard"
                    className="flex items-center justify-center gap-2 w-full px-4 py-2 text-sm font-bold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-all border border-slate-700 hover:border-slate-500"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to App
                </Link>
            </div>
        </aside>
    );
}
