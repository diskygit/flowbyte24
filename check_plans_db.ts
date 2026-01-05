import { supabase } from './src/lib/db';

async function checkPlans() {
    const { data, error } = await supabase.from('plans').select('*');
    if (error) {
        console.error('Error:', error);
    } else {
        console.log(JSON.stringify(data, null, 2));
    }
}

checkPlans();
