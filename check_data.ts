import { supabase } from './src/lib/db';

async function listAll() {
    console.log('--- Subscriptions Sample Row ---');
    const { data: sub, error: subErr } = await supabase.from('subscriptions').select('*').limit(1);
    if (subErr) {
        console.error('Error fetching subscriptions:', subErr);
    } else if (sub && sub.length > 0) {
        console.log('Columns in first row:', Object.keys(sub[0]));
        console.log('Data:', sub[0]);
    } else {
        console.log('No rows in subscriptions table.');
    }
}

listAll();
