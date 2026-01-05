import { supabase } from './src/lib/db';

async function verifyColumn() {
    try {
        console.log('Querying current_period_end directly...');
        const { data, error } = await supabase.from('subscriptions').select('current_period_end').limit(1);
        if (error) {
            console.error('Column query FAILED:', error);
        } else {
            console.log('Column query SUCCESS! Sample value:', data[0]?.current_period_end);
        }
    } catch (err) {
        console.error('Unexpected exception:', err);
    }
}

verifyColumn();
