-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PLANS
-- Stores subscription tiers (Basic, Pro, Premium)
CREATE TABLE public.plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE, -- 'basic', 'pro', 'premium'
    description TEXT,
    price_monthly INTEGER, -- In cents
    rate_limit_hz INTEGER NOT NULL DEFAULT 1, -- Messages per second
    allowed_exchanges TEXT[] NOT NULL DEFAULT '{}',
    allowed_instruments TEXT[] NOT NULL DEFAULT '{}', -- 'equity', 'futures', 'options'
    is_realtime BOOLEAN NOT NULL DEFAULT false, -- false = delayed
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Seed Plans
INSERT INTO public.plans (name, rate_limit_hz, allowed_exchanges, allowed_instruments, is_realtime)
VALUES 
('basic', 10, '{"NSE"}', '{"equity"}', false),
('pro', 100, '{"NSE", "BSE"}', '{"equity", "futures"}', true),
('premium', 10000, '{"NSE", "BSE", "MCX"}', '{"equity", "futures", "options"}', true)
ON CONFLICT (name) DO NOTHING;

-- 2. SUBSCRIPTIONS
-- Links a User (from Clerk/Auth) to a Plan
CREATE TABLE public.subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT NOT NULL, -- Clerk User ID (string)
    plan_id UUID REFERENCES public.plans(id),
    status TEXT NOT NULL DEFAULT 'active', -- 'active', 'canceled', 'expired'
    current_period_start TIMESTAMP WITH TIME ZONE,
    current_period_end TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id) -- One active subscription per user for simplicity
);

-- 3. API KEYS
-- Used for WebSocket Authentication
CREATE TABLE public.api_keys (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT NOT NULL, -- Clerk User ID
    label TEXT, -- e.g. "Trading Bot 1"
    key_prefix TEXT NOT NULL, -- first 8 chars for display "fb_live_..."
    secret_hash TEXT NOT NULL, -- SHA256 hash of the generated secret
    permissions JSONB DEFAULT '{}', -- Snapshot of allowed exchanges/symbols at creation time
    last_used_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for Speed
CREATE INDEX idx_subscriptions_user ON public.subscriptions(user_id);
CREATE INDEX idx_api_keys_lookup ON public.api_keys(key_prefix);
CREATE INDEX idx_api_keys_user ON public.api_keys(user_id);

-- RLS Policies (Row Level Security)
-- Enable RLS
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.api_keys ENABLE ROW LEVEL SECURITY;

-- Note: In this architecture, our Backend (Go/Node) uses the SERVICE_ROLE_KEY
-- which bypasses RLS. These policies are for Frontend access if needed.

-- 4. ACTIVITY LOGS
CREATE TABLE IF NOT EXISTS public.activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT NOT NULL,
    type TEXT NOT NULL, -- 'auth', 'api_key', 'websocket', 'billing', 'warning', 'error', 'info', 'success'
    event TEXT NOT NULL,
    metadata JSONB DEFAULT '{}',
    ip_address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for user activity lookups
CREATE INDEX IF NOT EXISTS idx_activity_logs_user ON public.activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_type ON public.activity_logs(type);
