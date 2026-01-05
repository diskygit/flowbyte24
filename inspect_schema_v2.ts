import { supabase } from './src/lib/db';

async function inspectSchema() {
    const { data, error } = await supabase.rpc('get_table_info', { table_name: 'subscriptions' });
    // If RPC doesn't exist, we can try a simple query and check the error message or data
    if (error) {
        console.log('Trying simple query to see columns...');
        const { data: sample, error: sampleError } = await supabase.from('subscriptions').select('*').limit(1);
        if (sample) {
            console.log('Columns:', Object.keys(sample[0]));
        } else {
            console.error('Sample failed:', sampleError);
        }
    } else {
        console.log('Table Info:', data);
    }
}

inspectSchema();
