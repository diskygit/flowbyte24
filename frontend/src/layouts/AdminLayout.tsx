import { Outlet, Navigate } from 'react-router-dom';
import { AdminSidebar } from '../components/AdminSidebar';
import { useSupabaseAuth } from '../hooks/useSupabaseAuth';

export default function AdminLayout() {
    const { user, isAdmin, loading } = useSupabaseAuth();

    if (loading) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-gray-50">
                <div className="animate-pulse flex flex-col items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-gray-200"></div>
                    <div className="h-4 w-32 rounded bg-gray-200"></div>
                </div>
            </div>
        );
    }

    if (!user || !isAdmin) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <div className="flex h-screen w-full bg-gray-50 dark:bg-slate-950 overflow-hidden font-sans text-slate-900 dark:text-slate-50">
            <AdminSidebar />
            <main className="flex-1 overflow-y-auto relative z-0">
                <Outlet />
            </main>
        </div>
    );
}
