-- ==============================================================================
-- MIGRATION: 20261210_exoadvancesite_unified_brain
-- TARGET PROJECT: ExoadvanceSite (rkncnrtzoyagjshujory)
-- ARCHITECTURE: 3-Zone Prefix Isolation (exo_* / web_* / brain_*)
-- ==============================================================================

-- ==============================================================================
-- ZONE 1: web_* (Multi-Site Client Website Lead Hub)
-- Note: public.web_leads already exists in ExoadvanceSite.
-- ==============================================================================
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

CREATE INDEX IF NOT EXISTS ix_web_sites_slug ON public.web_sites (site_slug);
CREATE INDEX IF NOT EXISTS ix_web_leads_site_slug ON public.web_leads (site_slug, created_at DESC);

-- ==============================================================================
-- ZONE 2: brain_* (EXO BRAIN Corporate Command Center, CRM & Outbound Engine)
-- ==============================================================================

-- 2.1 CRM Leads & Interactions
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

CREATE INDEX IF NOT EXISTS ix_brain_leads_email ON public.brain_leads (email);
CREATE INDEX IF NOT EXISTS ix_brain_leads_status ON public.brain_leads (status);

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

CREATE INDEX IF NOT EXISTS ix_brain_interactions_lead ON public.brain_interactions (lead_id, created_at DESC);

-- 2.2 Merchant POS Integrations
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

-- 2.3 EXO SALE B2B Outbound Engine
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

CREATE INDEX IF NOT EXISTS ix_brain_prospects_domain ON public.brain_prospects (domain);
CREATE INDEX IF NOT EXISTS ix_brain_prospects_status_score ON public.brain_prospects (status, score DESC);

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

CREATE INDEX IF NOT EXISTS ix_brain_email_logs_prospect ON public.brain_email_logs (prospect_id);
CREATE INDEX IF NOT EXISTS ix_brain_email_logs_status ON public.brain_email_logs (status);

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

-- 2.4 EXO BRAIN Phase 1: Portfolio Projects, Active Clients & Automated Reminders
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

CREATE INDEX IF NOT EXISTS ix_brain_projects_status ON public.brain_projects (status);
CREATE INDEX IF NOT EXISTS ix_brain_projects_slug ON public.brain_projects (slug);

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

CREATE INDEX IF NOT EXISTS ix_brain_clients_project ON public.brain_clients (project_id);
CREATE INDEX IF NOT EXISTS ix_brain_clients_status ON public.brain_clients (status);
CREATE INDEX IF NOT EXISTS ix_brain_clients_email ON public.brain_clients (email);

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

CREATE INDEX IF NOT EXISTS ix_brain_reminders_due_status ON public.brain_reminders (status, due_at ASC);
CREATE INDEX IF NOT EXISTS ix_brain_reminders_project ON public.brain_reminders (project_id);
CREATE INDEX IF NOT EXISTS ix_brain_reminders_client ON public.brain_reminders (client_id);

-- ==============================================================================
-- ZONE 3: HARDENED ROW LEVEL SECURITY (Strict Tenant Isolation)
-- ==============================================================================
ALTER TABLE public.web_sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.web_leads ENABLE ROW LEVEL SECURITY;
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

-- Service Role Policies (Backend Server Actions & API Routes)
DROP POLICY IF EXISTS "Allow service_role full access to web_sites" ON public.web_sites;
CREATE POLICY "Allow service_role full access to web_sites" ON public.web_sites FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service_role full access to web_leads" ON public.web_leads;
CREATE POLICY "Allow service_role full access to web_leads" ON public.web_leads FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service_role full access to brain_leads" ON public.brain_leads;
CREATE POLICY "Allow service_role full access to brain_leads" ON public.brain_leads FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service_role full access to brain_interactions" ON public.brain_interactions;
CREATE POLICY "Allow service_role full access to brain_interactions" ON public.brain_interactions FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service_role full access to brain_merchant_integrations" ON public.brain_merchant_integrations;
CREATE POLICY "Allow service_role full access to brain_merchant_integrations" ON public.brain_merchant_integrations FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service_role full access to brain_campaigns" ON public.brain_campaigns;
CREATE POLICY "Allow service_role full access to brain_campaigns" ON public.brain_campaigns FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service_role full access to brain_prospects" ON public.brain_prospects;
CREATE POLICY "Allow service_role full access to brain_prospects" ON public.brain_prospects FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service_role full access to brain_email_logs" ON public.brain_email_logs;
CREATE POLICY "Allow service_role full access to brain_email_logs" ON public.brain_email_logs FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service_role full access to brain_signal_observations" ON public.brain_signal_observations;
CREATE POLICY "Allow service_role full access to brain_signal_observations" ON public.brain_signal_observations FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service_role full access to brain_projects" ON public.brain_projects;
CREATE POLICY "Allow service_role full access to brain_projects" ON public.brain_projects FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service_role full access to brain_clients" ON public.brain_clients;
CREATE POLICY "Allow service_role full access to brain_clients" ON public.brain_clients FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service_role full access to brain_reminders" ON public.brain_reminders;
CREATE POLICY "Allow service_role full access to brain_reminders" ON public.brain_reminders FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Super Admin Policies (Only exo_is_super_admin(), NEVER open authenticated access)
DROP POLICY IF EXISTS "Allow super_admin full access to web_sites" ON public.web_sites;
CREATE POLICY "Allow super_admin full access to web_sites" ON public.web_sites FOR ALL TO authenticated USING (public.exo_is_super_admin()) WITH CHECK (public.exo_is_super_admin());

DROP POLICY IF EXISTS "Allow super_admin full access to brain_leads" ON public.brain_leads;
CREATE POLICY "Allow super_admin full access to brain_leads" ON public.brain_leads FOR ALL TO authenticated USING (public.exo_is_super_admin()) WITH CHECK (public.exo_is_super_admin());

DROP POLICY IF EXISTS "Allow super_admin full access to brain_interactions" ON public.brain_interactions;
CREATE POLICY "Allow super_admin full access to brain_interactions" ON public.brain_interactions FOR ALL TO authenticated USING (public.exo_is_super_admin()) WITH CHECK (public.exo_is_super_admin());

DROP POLICY IF EXISTS "Allow super_admin full access to brain_merchant_integrations" ON public.brain_merchant_integrations;
CREATE POLICY "Allow super_admin full access to brain_merchant_integrations" ON public.brain_merchant_integrations FOR ALL TO authenticated USING (public.exo_is_super_admin()) WITH CHECK (public.exo_is_super_admin());

DROP POLICY IF EXISTS "Allow super_admin full access to brain_campaigns" ON public.brain_campaigns;
CREATE POLICY "Allow super_admin full access to brain_campaigns" ON public.brain_campaigns FOR ALL TO authenticated USING (public.exo_is_super_admin()) WITH CHECK (public.exo_is_super_admin());

DROP POLICY IF EXISTS "Allow super_admin full access to brain_prospects" ON public.brain_prospects;
CREATE POLICY "Allow super_admin full access to brain_prospects" ON public.brain_prospects FOR ALL TO authenticated USING (public.exo_is_super_admin()) WITH CHECK (public.exo_is_super_admin());

DROP POLICY IF EXISTS "Allow super_admin full access to brain_email_logs" ON public.brain_email_logs;
CREATE POLICY "Allow super_admin full access to brain_email_logs" ON public.brain_email_logs FOR ALL TO authenticated USING (public.exo_is_super_admin()) WITH CHECK (public.exo_is_super_admin());

DROP POLICY IF EXISTS "Allow super_admin full access to brain_signal_observations" ON public.brain_signal_observations;
CREATE POLICY "Allow super_admin full access to brain_signal_observations" ON public.brain_signal_observations FOR ALL TO authenticated USING (public.exo_is_super_admin()) WITH CHECK (public.exo_is_super_admin());

DROP POLICY IF EXISTS "Allow super_admin full access to brain_projects" ON public.brain_projects;
CREATE POLICY "Allow super_admin full access to brain_projects" ON public.brain_projects FOR ALL TO authenticated USING (public.exo_is_super_admin()) WITH CHECK (public.exo_is_super_admin());

DROP POLICY IF EXISTS "Allow super_admin full access to brain_clients" ON public.brain_clients;
CREATE POLICY "Allow super_admin full access to brain_clients" ON public.brain_clients FOR ALL TO authenticated USING (public.exo_is_super_admin()) WITH CHECK (public.exo_is_super_admin());

DROP POLICY IF EXISTS "Allow super_admin full access to brain_reminders" ON public.brain_reminders;
CREATE POLICY "Allow super_admin full access to brain_reminders" ON public.brain_reminders FOR ALL TO authenticated USING (public.exo_is_super_admin()) WITH CHECK (public.exo_is_super_admin());

-- Public Contact Form Insert Policies ONLY on brain_leads and brain_interactions
DROP POLICY IF EXISTS "Allow public insert only on brain_leads" ON public.brain_leads;
CREATE POLICY "Allow public insert only on brain_leads" ON public.brain_leads FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public insert only on brain_interactions" ON public.brain_interactions;
CREATE POLICY "Allow public insert only on brain_interactions" ON public.brain_interactions FOR INSERT TO anon, authenticated WITH CHECK (true);

-- ==============================================================================
-- ZONE 4: INITIAL SEED DATA
-- ==============================================================================
INSERT INTO public.brain_projects (slug, name, description, category, status, health_status, production_url)
VALUES
  (
    'orderpoint-pos',
    'OrderPoint POS & Kiosks',
    'Flagship restaurant self-service kiosks, zero-commission POS & KDS platform for Florida restaurants.',
    'saas_product',
    'active',
    'healthy',
    'https://www.exoadvancellc.com/orderpoint'
  ),
  (
    'exo-digital-menu',
    'Exo Digital Menu & TV Screens SaaS',
    'Multi-tenant digital menu boards, TV screen rotation & QR catalog SaaS (exo_* tables).',
    'saas_product',
    'active',
    'healthy',
    'https://www.exoadvancellc.com'
  ),
  (
    'website-exoadvance',
    'Exo Advance Corporate & Multi-Site Web Leads',
    'Main corporate web platform, multi-site client lead router (web_*), EXO SALE outbound engine & EXO BRAIN hub.',
    'internal_platform',
    'active',
    'healthy',
    'https://www.exoadvancellc.com'
  )
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.web_sites (site_slug, site_name, client_name, domain, notify_email, is_active)
VALUES
  (
    'exoadvance-main',
    'Exo Advance Corporate Website',
    'Exo Advance LLC',
    'exoadvancellc.com',
    'contact@exoadvancellc.com',
    true
  )
ON CONFLICT (site_slug) DO NOTHING;
