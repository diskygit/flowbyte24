import { createApiKey } from '../src/lib/db';
import dotenv from 'dotenv';
dotenv.config();

// User ID from logs: 304e517b-72a8-4f34-a906-acca29cbc396
const USER_ID = '304e517b-72a8-4f34-a906-acca29cbc396';

async function main() {
    try {
        console.log(`Generating API Key for user ${USER_ID}...`);
        const result = await createApiKey(USER_ID, 'Quick Start Key');
        console.log('API Key Created Successfully!');
        console.log('Key ID:', result.key_id);
    } catch (err) {
        console.error('Failed to create key:', err);
    }
}

main();
