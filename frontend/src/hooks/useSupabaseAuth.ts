import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { User, Session } from '@supabase/supabase-js';

export function useSupabaseAuth() {
    const [user, setUser] = useState<User | null>(null);
    const [session, setSession] = useState<Session | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Get initial session
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setUser(session?.user ?? null);
            setLoading(false);
        });

        // Listen for changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            setUser(session?.user ?? null);
            setLoading(false);
        });

        return () => subscription.unsubscribe();
    }, []);

    const signOut = () => supabase.auth.signOut();

    // Check if user is admin
    // Note: In production this should check a claim or DB role.
    // Ideally this matches the server-side ADMIN_EMAILS check.
    const admins = ['d2k4c6@gmail.com', 'admin@flowbyte.com'];
    const isAdmin = user?.email ? admins.includes(user.email) : false;

    return { user, session, loading, isSignedIn: !!user, signOut, isAdmin };
}
