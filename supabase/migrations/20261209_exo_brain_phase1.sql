-- ==============================================================================
-- MIGRATION: 20261209_exo_brain_phase1
-- MODULE: EXO BRAIN Phase 1 - Multi-Project Registry, Active Clients & Reminders
-- ==============================================================================

-- 1. PROJECTS TABLE (Unified Company Portfolio)
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL DEFAULT 'saas_product', -- 'saas_product' | 'internal_platform' | 'client_project'
  status TEXT NOT NULL DEFAULT 'active', -- 'active' | 'maintenance' | 'development' | 'archived'
  health_status TEXT NOT NULL DEFAULT 'healthy', -- 'healthy' | 'degraded' | 'incident'
  production_url TEXT,
  webhook_secret_hint TEXT,
  monthly_revenue_cents BIGINT NOT NULL DEFAULT 0,
  monthly_cost_cents BIGINT NOT NULL DEFAULT 0,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS ix_projects_status ON public.projects (status);
CREATE INDEX IF NOT EXISTS ix_projects_slug ON public.projects (slug);

-- 2. CLIENTS TABLE (Converted Active Customers)
CREATE TABLE IF NOT EXISTS public.clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  company_name TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  city TEXT,
  status TEXT NOT NULL DEFAULT 'active', -- 'onboarding' | 'active' | 'at_risk' | 'paused' | 'churned'
  plan_name TEXT,
  mrr_cents BIGINT NOT NULL DEFAULT 0,
  billing_cycle TEXT NOT NULL DEFAULT 'monthly', -- 'monthly' | 'annual' | 'one_time'
  next_billing_date DATE,
  notes TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS ix_clients_project ON public.clients (project_id);
CREATE INDEX IF NOT EXISTS ix_clients_status ON public.clients (status);
CREATE INDEX IF NOT EXISTS ix_clients_email ON public.clients (email);

-- 3. REMINDERS TABLE (Smart Follow-Ups, Billing & Internal Tasks)
CREATE TABLE IF NOT EXISTS public.reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
  lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL DEFAULT 'follow_up', -- 'follow_up' | 'billing' | 'support' | 'renewal' | 'internal'
  priority TEXT NOT NULL DEFAULT 'normal', -- 'low' | 'normal' | 'high' | 'urgent'
  due_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending' | 'completed' | 'snoozed' | 'cancelled'
  notify_channel TEXT NOT NULL DEFAULT 'sms', -- 'sms' | 'email' | 'both' | 'in_app'
  notified_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS ix_reminders_due_status ON public.reminders (status, due_at ASC);
CREATE INDEX IF NOT EXISTS ix_reminders_project ON public.reminders (project_id);
CREATE INDEX IF NOT EXISTS ix_reminders_client ON public.reminders (client_id);

-- 4. ENABLE ROW LEVEL SECURITY (RLS)
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reminders ENABLE ROW LEVEL SECURITY;

-- 5. RLS POLICIES FOR SERVICE ROLE (SERVER BACKEND)
DROP POLICY IF EXISTS "Allow service_role full access to projects" ON public.projects;
CREATE POLICY "Allow service_role full access to projects" ON public.projects FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service_role full access to clients" ON public.clients;
CREATE POLICY "Allow service_role full access to clients" ON public.clients FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service_role full access to reminders" ON public.reminders;
CREATE POLICY "Allow service_role full access to reminders" ON public.reminders FOR ALL TO service_role USING (true) WITH CHECK (true);

-- 6. SEED INITIAL EXO ADVANCE PROJECTS
INSERT INTO public.projects (slug, name, description, category, status, health_status, production_url)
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
    'website-exoadvance',
    'Exo Advance Corporate & AI CRM',
    'Main corporate web platform, EXO SALE outbound prospecting engine, Karen Mendoza AI sales agent & EXO BRAIN hub.',
    'internal_platform',
    'active',
    'healthy',
    'https://www.exoadvancellc.com'
  )
ON CONFLICT (slug) DO NOTHING;
