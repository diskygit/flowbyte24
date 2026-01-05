import { Outlet } from 'react-router-dom';
import { Sidebar } from '../../components/Sidebar';
import { Bell, User } from 'lucide-react';

export function DashboardLayout() {
  return (
    <div className="h-screen flex bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="h-16 border-b border-border flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <input
              type="search"
              placeholder="Search..."
              className="px-4 py-2 rounded-lg bg-secondary border border-border w-64 focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2 rounded-lg hover:bg-secondary relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full" />
            </button>
            <button className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-secondary">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
              <span>Account</span>
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-auto p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
