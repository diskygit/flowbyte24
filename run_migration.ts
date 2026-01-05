import { supabase } from './src/lib/db';

async function tryMigrate() {
    const sql = `
        ALTER TABLE public.subscriptions ADD COLUMN IF NOT EXISTS current_period_start TIMESTAMP WITH TIME ZONE;
        ALTER TABLE public.subscriptions ADD COLUMN IF NOT EXISTS current_period_end TIMESTAMP WITH TIME ZONE;
    `;

    console.log('Attempting to add columns...');
    // Try via a likely RPC name
    const { data, error } = await supabase.rpc('exec_sql', { sql_query: sql });

    if (error) {
        console.error('Migration failed via RPC:', error.message);
        console.log('\n--- MANUAL ACTION REQUIRED ---\n');
        console.log('Please run the following SQL in your Supabase SQL Editor:');
        console.log(sql);
    } else {
        console.log('Migration successful!');
    }
}

tryMigrate();
