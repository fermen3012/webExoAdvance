-- EXO ADVANCE LLC - Schema for Supabase Postgres
-- Execute this script in Supabase Dashboard -> SQL Editor

-- 1. LEADS TABLE
CREATE TABLE IF NOT EXISTS public.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  full_name TEXT NOT NULL,
  company TEXT,
  email TEXT NOT NULL,
  phone TEXT,
  service TEXT NOT NULL DEFAULT 'General Inquiry',
  message TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT 'website',
  status TEXT NOT NULL DEFAULT 'new',
  notes TEXT
);

-- Fix lead_status ENUM or column type in Supabase if restricted
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'lead_status') THEN
    ALTER TYPE public.lead_status ADD VALUE IF NOT EXISTS 'ai_processed';
  END IF;
EXCEPTION
  WHEN OTHERS THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE public.leads ALTER COLUMN status TYPE TEXT USING status::TEXT;
EXCEPTION
  WHEN OTHERS THEN NULL;
END $$;

-- Ensure all required columns exist
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS full_name TEXT;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS company TEXT;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS service TEXT DEFAULT 'General Inquiry';
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS message TEXT DEFAULT '';
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS source TEXT DEFAULT 'website';
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'new';
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS notes TEXT;

-- Enable Row Level Security
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Safely drop permissive and legacy policies
DROP POLICY IF EXISTS "Allow public insert into leads" ON public.leads;
DROP POLICY IF EXISTS "Allow authenticated full access to leads" ON public.leads;
DROP POLICY IF EXISTS "Allow full access to leads" ON public.leads;
DROP POLICY IF EXISTS "Allow public insert only on leads" ON public.leads;
DROP POLICY IF EXISTS "Allow service_role full access to leads" ON public.leads;

-- [HARDENING SEC-01] Public/Anon can ONLY insert new inquiries (no read, no update, no delete)
CREATE POLICY "Allow public insert only on leads" 
  ON public.leads 
  FOR INSERT 
  TO anon, authenticated
  WITH CHECK (true);

-- [HARDENING SEC-01] Full access restricted to service_role (server backend)
CREATE POLICY "Allow service_role full access to leads" 
  ON public.leads 
  FOR ALL 
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 2. INTERACTIONS TABLE
CREATE TABLE IF NOT EXISTS public.interactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID REFERENCES public.leads(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  type TEXT NOT NULL DEFAULT 'note', -- 'website_inquiry', 'ai_response', 'note', 'status_change'
  content TEXT NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  sentiment TEXT,
  ai_score NUMERIC
);

-- Ensure all required columns exist
ALTER TABLE public.interactions ADD COLUMN IF NOT EXISTS lead_id UUID REFERENCES public.leads(id) ON DELETE CASCADE;
ALTER TABLE public.interactions ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'note';
ALTER TABLE public.interactions ADD COLUMN IF NOT EXISTS content TEXT;
ALTER TABLE public.interactions ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb;
ALTER TABLE public.interactions ADD COLUMN IF NOT EXISTS sentiment TEXT;
ALTER TABLE public.interactions ADD COLUMN IF NOT EXISTS ai_score NUMERIC;

-- Fix legacy NOT NULL constraints on interactions table if present
DO $$
BEGIN
  ALTER TABLE public.interactions ALTER COLUMN direction DROP NOT NULL;
EXCEPTION
  WHEN OTHERS THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE public.interactions ALTER COLUMN created_by DROP NOT NULL;
EXCEPTION
  WHEN OTHERS THEN NULL;
END $$;

-- Enable Row Level Security
ALTER TABLE public.interactions ENABLE ROW LEVEL SECURITY;

-- Safely drop permissive and legacy policies
DROP POLICY IF EXISTS "Allow public insert into interactions" ON public.interactions;
DROP POLICY IF EXISTS "Allow authenticated full access to interactions" ON public.interactions;
DROP POLICY IF EXISTS "Allow full access to interactions" ON public.interactions;
DROP POLICY IF EXISTS "Allow public insert only on interactions" ON public.interactions;
DROP POLICY IF EXISTS "Allow service_role full access to interactions" ON public.interactions;

-- [HARDENING SEC-01] Public/Anon can ONLY insert initial interaction records linked to their inquiry
CREATE POLICY "Allow public insert only on interactions" 
  ON public.interactions 
  FOR INSERT 
  TO anon, authenticated
  WITH CHECK (true);

-- [HARDENING SEC-01] Full access restricted to service_role (server backend)
CREATE POLICY "Allow service_role full access to interactions" 
  ON public.interactions 
  FOR ALL 
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 3. MERCHANT INTEGRATIONS TABLE (OrderPoint Hub: Clover, Square, Toast, Standalone)
CREATE TABLE IF NOT EXISTS public.merchant_integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  restaurant_id UUID NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  provider TEXT NOT NULL, -- 'clover' | 'square' | 'toast' | 'standalone'
  status TEXT NOT NULL DEFAULT 'active', -- 'active' | 'disconnected' | 'error'
  encrypted_credentials TEXT NOT NULL, -- AES-256-GCM ciphertext:iv:authTag
  merchant_account_id TEXT, -- External Merchant ID (Clover merchantId, Square locationId, Toast restaurantGuid)
  settings JSONB NOT NULL DEFAULT '{"auto_inject": true, "print_ticket": true, "fallback_to_kds": true}'::jsonb,
  last_synced_at TIMESTAMPTZ,
  last_error TEXT,
  CONSTRAINT unique_restaurant_provider UNIQUE (restaurant_id, provider)
);

-- Ensure orders table has integration tracking columns
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS external_order_id TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS external_pos_provider TEXT DEFAULT 'standalone';
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS external_sync_status TEXT DEFAULT 'synced';
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS external_sync_error TEXT;

-- Enable Row Level Security
ALTER TABLE public.merchant_integrations ENABLE ROW LEVEL SECURITY;

-- Clean up legacy or conflicting policies
DROP POLICY IF EXISTS "Allow service_role full access to merchant_integrations" ON public.merchant_integrations;

-- [HARDENING SEC-02] Restrict merchant_integrations access exclusively to server backend (service_role)
CREATE POLICY "Allow service_role full access to merchant_integrations"
  ON public.merchant_integrations
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 4. EXO SALE OUTBOUND B2B ENGINE (Campaigns, Prospects, Email Logs, Signals)
CREATE TABLE IF NOT EXISTS public.campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  name TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  niche_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  inclusion_criteria JSONB NOT NULL DEFAULT '{}'::jsonb,
  exclusion_criteria JSONB NOT NULL DEFAULT '{}'::jsonb,
  send_params JSONB NOT NULL DEFAULT '{"daily_limit": 50, "send_window": "09:00-17:00", "min_score": 75}'::jsonb
);

CREATE TABLE IF NOT EXISTS public.prospects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE SET NULL,
  domain TEXT NOT NULL,
  url TEXT NOT NULL,
  company_name TEXT,
  contact_name TEXT,
  role TEXT,
  email TEXT,
  email_status TEXT NOT NULL DEFAULT 'unknown',
  score INTEGER NOT NULL DEFAULT 0,
  priority_tier TEXT NOT NULL DEFAULT 'tier_3_low',
  status TEXT NOT NULL DEFAULT 'READY_REVIEW',
  signals JSONB NOT NULL DEFAULT '{}'::jsonb,
  scrape_metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  personalization_notes TEXT
);

CREATE INDEX IF NOT EXISTS ix_prospects_domain ON public.prospects (domain);
CREATE INDEX IF NOT EXISTS ix_prospects_status_score ON public.prospects (status, score DESC);

CREATE TABLE IF NOT EXISTS public.email_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  prospect_id UUID NOT NULL REFERENCES public.prospects(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE SET NULL,
  step_number INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'READY_REVIEW',
  draft_subject TEXT NOT NULL,
  draft_body TEXT NOT NULL,
  final_subject TEXT,
  final_body TEXT,
  sender_email TEXT DEFAULT 'contact@exoadvancellc.com',
  recipient_email TEXT NOT NULL,
  message_id TEXT,
  gate_check_result JSONB NOT NULL DEFAULT '{"passed": true, "reasons": []}'::jsonb,
  sent_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS ix_email_logs_prospect ON public.email_logs (prospect_id);
CREATE INDEX IF NOT EXISTS ix_email_logs_status ON public.email_logs (status);

CREATE TABLE IF NOT EXISTS public.signal_observations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  prospect_id UUID NOT NULL REFERENCES public.prospects(id) ON DELETE CASCADE,
  company_domain TEXT NOT NULL,
  collector TEXT NOT NULL,
  signal_code TEXT NOT NULL,
  category TEXT NOT NULL,
  value_num NUMERIC,
  value_text TEXT,
  confidence NUMERIC NOT NULL DEFAULT 1.0
);

ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prospects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.signal_observations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow service_role full access to campaigns" ON public.campaigns;
CREATE POLICY "Allow service_role full access to campaigns" ON public.campaigns FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service_role full access to prospects" ON public.prospects;
CREATE POLICY "Allow service_role full access to prospects" ON public.prospects FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service_role full access to email_logs" ON public.email_logs;
CREATE POLICY "Allow service_role full access to email_logs" ON public.email_logs FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service_role full access to signal_observations" ON public.signal_observations;
CREATE POLICY "Allow service_role full access to signal_observations" ON public.signal_observations FOR ALL TO service_role USING (true) WITH CHECK (true);

-- 5. UNIFIED SHARED PROJECT SCHEMA (ExoadvanceSite: web_* & brain_*)
CREATE TABLE IF NOT EXISTS public.web_sites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  site_slug TEXT UNIQUE NOT NULL,
  site_name TEXT NOT NULL,
  client_name TEXT,
  domain TEXT,
  notify_email TEXT,
  notify_phone TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  cors_origins TEXT[] NOT NULL DEFAULT '{}'::text[],
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS public.brain_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  full_name TEXT NOT NULL,
  company TEXT,
  email TEXT NOT NULL,
  phone TEXT,
  service TEXT NOT NULL,
  message TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'website_contact',
  status TEXT NOT NULL DEFAULT 'new',
  notes TEXT
);

CREATE TABLE IF NOT EXISTS public.brain_interactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID REFERENCES public.brain_leads(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  type TEXT NOT NULL DEFAULT 'note',
  content TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  sentiment TEXT,
  ai_score NUMERIC
);

CREATE TABLE IF NOT EXISTS public.brain_merchant_integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  restaurant_id UUID NOT NULL,
  provider TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  encrypted_credentials TEXT NOT NULL,
  merchant_account_id TEXT,
  settings JSONB NOT NULL DEFAULT '{"auto_inject": true, "print_ticket": true, "fallback_to_kds": true}'::jsonb,
  last_synced_at TIMESTAMPTZ,
  last_error TEXT,
  CONSTRAINT unique_brain_merchant_provider UNIQUE (restaurant_id, provider)
);

CREATE TABLE IF NOT EXISTS public.brain_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  name TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  niche_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  inclusion_criteria JSONB NOT NULL DEFAULT '{}'::jsonb,
  exclusion_criteria JSONB NOT NULL DEFAULT '{}'::jsonb,
  send_params JSONB NOT NULL DEFAULT '{"daily_limit": 50, "send_window": "09:00-17:00", "min_score": 75}'::jsonb
);

CREATE TABLE IF NOT EXISTS public.brain_prospects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  campaign_id UUID REFERENCES public.brain_campaigns(id) ON DELETE SET NULL,
  domain TEXT NOT NULL,
  url TEXT NOT NULL,
  company_name TEXT,
  contact_name TEXT,
  role TEXT,
  email TEXT,
  email_status TEXT NOT NULL DEFAULT 'unknown',
  score INTEGER NOT NULL DEFAULT 0,
  priority_tier TEXT NOT NULL DEFAULT 'tier_3_low',
  status TEXT NOT NULL DEFAULT 'READY_REVIEW',
  signals JSONB NOT NULL DEFAULT '{}'::jsonb,
  scrape_metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  personalization_notes TEXT
);

CREATE TABLE IF NOT EXISTS public.brain_email_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  prospect_id UUID NOT NULL REFERENCES public.brain_prospects(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES public.brain_campaigns(id) ON DELETE SET NULL,
  step_number INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'READY_REVIEW',
  draft_subject TEXT NOT NULL,
  draft_body TEXT NOT NULL,
  final_subject TEXT,
  final_body TEXT,
  sender_email TEXT DEFAULT 'contact@exoadvancellc.com',
  recipient_email TEXT NOT NULL,
  message_id TEXT,
  gate_check_result JSONB NOT NULL DEFAULT '{"passed": true, "reasons": []}'::jsonb,
  sent_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.brain_signal_observations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  prospect_id UUID NOT NULL REFERENCES public.brain_prospects(id) ON DELETE CASCADE,
  company_domain TEXT NOT NULL,
  collector TEXT NOT NULL,
  signal_code TEXT NOT NULL,
  category TEXT NOT NULL,
  value_num NUMERIC,
  value_text TEXT,
  confidence NUMERIC NOT NULL DEFAULT 1.0
);

CREATE TABLE IF NOT EXISTS public.brain_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL DEFAULT 'saas_product',
  status TEXT NOT NULL DEFAULT 'active',
  health_status TEXT NOT NULL DEFAULT 'healthy',
  production_url TEXT,
  webhook_secret_hint TEXT,
  monthly_revenue_cents BIGINT NOT NULL DEFAULT 0,
  monthly_cost_cents BIGINT NOT NULL DEFAULT 0,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS public.brain_clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  lead_id UUID REFERENCES public.brain_leads(id) ON DELETE SET NULL,
  project_id UUID REFERENCES public.brain_projects(id) ON DELETE SET NULL,
  company_name TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  city TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  plan_name TEXT,
  mrr_cents BIGINT NOT NULL DEFAULT 0,
  billing_cycle TEXT NOT NULL DEFAULT 'monthly',
  next_billing_date DATE,
  notes TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS public.brain_reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  project_id UUID REFERENCES public.brain_projects(id) ON DELETE SET NULL,
  client_id UUID REFERENCES public.brain_clients(id) ON DELETE SET NULL,
  lead_id UUID REFERENCES public.brain_leads(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL DEFAULT 'follow_up',
  priority TEXT NOT NULL DEFAULT 'normal',
  due_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  notify_channel TEXT NOT NULL DEFAULT 'sms',
  notified_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);

ALTER TABLE public.web_sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_merchant_integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_prospects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_email_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_signal_observations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_reminders ENABLE ROW LEVEL SECURITY;



