-- ==============================================================================
-- MIGRATION: 20261218_brain_documents_quotes_invoices
-- TARGET PROJECT: ExoadvanceSite (rkncnrtzoyagjshujory)
-- MODULE: Quotes & Invoices Control Table (brain_documents)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.brain_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  doc_type TEXT NOT NULL DEFAULT 'quote', -- 'quote' | 'invoice'
  doc_number TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft', -- 'draft' | 'sent' | 'accepted' | 'paid' | 'overdue' | 'cancelled'
  issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE,
  validity_days INTEGER NOT NULL DEFAULT 15,
  client_name TEXT NOT NULL,
  client_email TEXT,
  client_phone TEXT,
  client_id UUID REFERENCES public.brain_clients(id) ON DELETE SET NULL,
  lead_id UUID REFERENCES public.brain_leads(id) ON DELETE SET NULL,
  project_title TEXT,
  delivery_model TEXT DEFAULT 'Turnkey Implementation',
  currency TEXT NOT NULL DEFAULT 'USD',
  banner_title TEXT,
  banner_subtitle TEXT,
  banner_badge TEXT DEFAULT 'Turnkey Ready to Operate',
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  subtotal_cents BIGINT NOT NULL DEFAULT 0,
  tax_cents BIGINT NOT NULL DEFAULT 0,
  total_cents BIGINT NOT NULL DEFAULT 0,
  recurring_note TEXT,
  notes_highlight_title TEXT,
  notes_highlight_body TEXT,
  commercial_terms JSONB NOT NULL DEFAULT '[]'::jsonb,
  rep_name TEXT NOT NULL DEFAULT 'Fernando Mendoza',
  rep_phone TEXT NOT NULL DEFAULT '(727) 307-2089',
  rep_email TEXT NOT NULL DEFAULT 'ofer.mendoza2021@gmail.com',
  rep_location TEXT NOT NULL DEFAULT 'Florida, USA'
);

CREATE INDEX IF NOT EXISTS ix_brain_documents_type_status ON public.brain_documents (doc_type, status);
CREATE INDEX IF NOT EXISTS ix_brain_documents_created ON public.brain_documents (created_at DESC);

ALTER TABLE public.brain_documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow service_role full access to brain_documents" ON public.brain_documents;
CREATE POLICY "Allow service_role full access to brain_documents" ON public.brain_documents FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow super_admin full access to brain_documents" ON public.brain_documents;
CREATE POLICY "Allow super_admin full access to brain_documents" ON public.brain_documents FOR ALL TO authenticated USING (public.exo_is_super_admin()) WITH CHECK (public.exo_is_super_admin());
