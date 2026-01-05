import { Navigate, useLocation } from 'react-router-dom';
import { useSupabaseAuth } from '../hooks/useSupabaseAuth';
import React from 'react';

export function RequireAuth({ children }: { children: React.ReactNode }) {
    const { isSignedIn, loading } = useSupabaseAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0B0F1A] flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
            </div>
        );
    }

    if (!isSignedIn) {
        return <Navigate to="/sign-in" state={{ from: location }} replace />;
    }

    return <>{children}</>;
}
