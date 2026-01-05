import { adminUpdateSubscription } from './src/lib/db';

async function testUpdate() {
    const userId = '09292c3a-8692-49f3-8096-acca29cbc396'; // From user's screenshot
    try {
        console.log(`Attempting to update user ${userId} to pro...`);
        await adminUpdateSubscription(userId, 'pro', 'active');
        console.log('Update successful!');
    } catch (err) {
        console.error('Update failed:', err);
    }
}

testUpdate();
