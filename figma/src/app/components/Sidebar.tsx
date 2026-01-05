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
  Settings 
} from 'lucide-react';

const navigation = [
  { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Subscriptions', path: '/dashboard/subscriptions', icon: CreditCard },
  { name: 'API Keys', path: '/dashboard/api-keys', icon: Key },
  { name: 'Live Preview', path: '/dashboard/live-preview', icon: Eye },
  { name: 'Playground', path: '/dashboard/playground', icon: Terminal },
  { name: 'Usage', path: '/dashboard/usage', icon: BarChart3 },
  { name: 'Logs', path: '/dashboard/logs', icon: Activity },
  { name: 'Billing', path: '/dashboard/billing', icon: DollarSign },
  { name: 'Settings', path: '/dashboard/settings', icon: Settings },
];

export function Sidebar() {
  const location = useLocation();

  return (
    <div className="h-full w-64 bg-sidebar border-r border-sidebar-border flex flex-col">
      <div className="p-6 border-b border-sidebar-border">
        <h2 className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          MarketData
        </h2>
        <p className="text-sm text-muted-foreground mt-1">Enterprise API</p>
      </div>
      
      <nav className="flex-1 p-4 space-y-1">
        {navigation.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`
                flex items-center gap-3 px-4 py-3 rounded-lg transition-all
                ${isActive 
                  ? 'bg-primary/10 text-primary border border-primary/30' 
                  : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-accent-foreground'
                }
              `}
            >
              <Icon className="w-5 h-5" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
