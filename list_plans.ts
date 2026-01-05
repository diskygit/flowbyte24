import { supabase } from './src/lib/db';

async function listPlans() {
    const { data, error } = await supabase.from('plans').select('*');
    if (error) {
        console.error('Error fetching plans:', error);
    } else {
        console.log('Plans in DB:');
        data.forEach(p => console.log(`- ${p.name} (${p.id})`));
    }
}

listPlans();
