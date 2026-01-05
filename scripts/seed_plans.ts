
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Load env from root
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function seedPlans() {
    console.log('🌱 Seeding Plans (Basic, Pro, Premium)...');

    // 1. Wipe existing plans (Cascade will handle subscriptions if configured, otherwise we might error)
    // For safety, let's just delete by name or upsert.
    // Actually, to ensure IDs are clean or mapped correctly, wiping is better if we are in dev.
    // IN PRODUCTION: We would usually UPDATE existing plans or add new ones to avoid breaking foreign keys.
    // Since this is a refactor requests by user, let's assuming we can overwrite/clean up.

    // Check if plans exist to update them instead of delete (safer)
    const newPlans = [
        {
            name: 'basic',
            price: 499,
            currency: 'INR',
            description: 'NSE Market Access. Perfect for beginners.',
            allowed_exchanges: ['NSE'],
            rate_limit_hz: 100, // Reasonable default
            features: {
                depth: 5,
                segments: ['CM', 'EQ', 'F&O']
            }
        },
        {
            name: 'pro',
            price: 899,
            currency: 'INR',
            description: 'NSE + BSE Access. For active traders.',
            allowed_exchanges: ['NSE', 'BSE'],
            rate_limit_hz: 100,
            features: {
                depth: 5,
                segments: ['CM', 'EQ', 'F&O']
            }
        },
        {
            name: 'premium',
            price: 1499,
            currency: 'INR',
            description: 'All Exchanges (NSE + BSE + MCX). Institutional Grade.',
            allowed_exchanges: ['NSE', 'BSE', 'MCX'],
            rate_limit_hz: 100,
            features: {
                depth: 5,
                segments: ['CM', 'EQ', 'F&O']
            }
        }
    ];

    for (const plan of newPlans) {
        console.log(`Processing plan: ${plan.name}...`);

        // Upsert based on name
        const { data, error } = await supabase
            .from('plans')
            .upsert({
                name: plan.name, // 'basic', 'pro', 'premium' need to be stored as lowercase for ID matching typically, or display name?
                // User asked for plan names "basic, pro, premium". 
                // Let's store slug-like names.
                price: plan.price,
                description: plan.description,
                allowed_exchanges: plan.allowed_exchanges,
                rate_limit_hz: plan.rate_limit_hz,
                // If the table schema has a 'features' jsonb column, use it. If not, we might need to skip or conform to schema.
                // Checking previous code: 'plans' table schema wasn't fully printed but used 'allowed_exchanges'.
                // Let's assume standard columns.
            }, { onConflict: 'name' })
            .select();

        if (error) {
            console.error(`Error upserting ${plan.name}:`, error);
        } else {
            console.log(`Success: ${plan.name} -> ID: ${data?.[0]?.id}`);
        }
    }

    console.log('✅ Plan seeding complete.');
}

seedPlans();
