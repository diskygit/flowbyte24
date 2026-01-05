
import { supabase } from './src/lib/db';
import dotenv from 'dotenv';

dotenv.config();

async function main() {
    const targetId = '304e517b-72a8-4f34-a906-acca29cbc396';
    console.log(`Checking user: ${targetId}`);

    const { data: { user }, error } = await supabase.auth.admin.getUserById(targetId);

    if (error) {
        console.error('Error fetching user:', error.message);
    } else if (user) {
        console.log('User found:', user.email);
        console.log('Metadata:', user.user_metadata);
    } else {
        console.log('User NOT found (data is null)');
    }
}

main();
