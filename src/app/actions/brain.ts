"use server";

import { createAdminServiceClient, hasValidServiceRoleKey } from "@/lib/supabase/server";
import { isServerAdminAuthenticated } from "@/app/actions/auth";
import { Database } from "@/lib/supabase/types";
import { sendCustomAdminSMS } from "@/lib/sms/send-sms";

export type ProjectRow = Database["public"]["Tables"]["brain_projects"]["Row"];
export type ClientRow = Database["public"]["Tables"]["brain_clients"]["Row"];
export type ReminderRow = Database["public"]["Tables"]["brain_reminders"]["Row"];
export type WebSiteRow = Database["public"]["Tables"]["web_sites"]["Row"];
export type WebLeadRow = Database["public"]["Tables"]["web_leads"]["Row"];

const DEFAULT_FALLBACK_PROJECTS: ProjectRow[] = [
  {
    id: "default-orderpoint-pos",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    slug: "orderpoint-pos",
    name: "OrderPoint POS & Kiosks",
    description:
      "Flagship restaurant self-service kiosks, zero-commission POS & KDS platform for Florida restaurants.",
    category: "saas_product",
    status: "active",
    health_status: "healthy",
    production_url: "https://www.exoadvancellc.com/orderpoint",
    webhook_secret_hint: null,
    monthly_revenue_cents: 0,
    monthly_cost_cents: 0,
    metadata: {},
  },
  {
    id: "default-exo-digital-menu",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    slug: "exo-digital-menu",
    name: "Exo Digital Menu & TV Screens SaaS",
    description:
      "Multi-tenant digital menu boards, TV screen rotation & QR catalog SaaS (exo_* tables).",
    category: "saas_product",
    status: "active",
    health_status: "healthy",
    production_url: "https://www.exoadvancellc.com",
    webhook_secret_hint: null,
    monthly_revenue_cents: 0,
    monthly_cost_cents: 0,
    metadata: {},
  },
  {
    id: "default-website-exoadvance",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    slug: "website-exoadvance",
    name: "Exo Advance Corporate & Multi-Site Web Leads",
    description:
      "Main corporate web platform, multi-site client lead router (web_*), EXO SALE outbound engine & EXO BRAIN hub.",
    category: "internal_platform",
    status: "active",
    health_status: "healthy",
    production_url: "https://www.exoadvancellc.com",
    webhook_secret_hint: null,
    monthly_revenue_cents: 0,
    monthly_cost_cents: 0,
    metadata: {},
  },
];

export interface BrainOverviewResponse {
  success: boolean;
  projects: ProjectRow[];
  clients: ClientRow[];
  reminders: ReminderRow[];
  webSites: WebSiteRow[];
  webLeads: WebLeadRow[];
  digitalMenuTenantsCount: number;
  serviceRoleConfigured: boolean;
  migrationRequired?: boolean;
  error?: string;
}

/**
 * Fetches all EXO BRAIN entities (Projects, Active Clients, Reminders, Client Web Sites/Leads, and Digital Menu Tenants count) in parallel.
 */
export async function fetchBrainOverview(): Promise<BrainOverviewResponse> {
  const isAuthed = await isServerAdminAuthenticated();
  const serviceRoleConfigured = hasValidServiceRoleKey();

  if (!isAuthed) {
    return {
      success: false,
      projects: [],
      clients: [],
      reminders: [],
      webSites: [],
      webLeads: [],
      digitalMenuTenantsCount: 0,
      serviceRoleConfigured,
      error: "Unauthorized admin session.",
    };
  }

  try {
    const supabase = createAdminServiceClient();
    const [projectsRes, clientsRes, remindersRes, webSitesRes, webLeadsRes, tenantsRes] = await Promise.all([
      supabase.from("brain_projects").select("*").order("created_at", { ascending: true }),
      supabase.from("brain_clients").select("*").order("created_at", { ascending: false }),
      supabase.from("brain_reminders").select("*").order("due_at", { ascending: true }),
      supabase.from("web_sites").select("*").order("created_at", { ascending: true }),
      supabase.from("web_leads").select("*").order("created_at", { ascending: false }).limit(100),
      supabase.from("exo_tenants").select("id", { count: "exact", head: true }),
    ]);

    const missingTableError =
      projectsRes.error?.code === "42P01" ||
      projectsRes.error?.message?.includes("does not exist") ||
      projectsRes.error?.message?.includes("schema cache");

    if (missingTableError) {
      return {
        success: true,
        projects: DEFAULT_FALLBACK_PROJECTS,
        clients: [],
        reminders: [],
        webSites: [],
        webLeads: [],
        digitalMenuTenantsCount: 0,
        serviceRoleConfigured,
        migrationRequired: true,
      };
    }

    if (projectsRes.error && serviceRoleConfigured) {
      return {
        success: false,
        projects: DEFAULT_FALLBACK_PROJECTS,
        clients: [],
        reminders: [],
        webSites: [],
        webLeads: [],
        digitalMenuTenantsCount: 0,
        serviceRoleConfigured,
        error: projectsRes.error.message,
      };
    }

    return {
      success: true,
      projects:
        projectsRes.data && projectsRes.data.length > 0
          ? (projectsRes.data as ProjectRow[])
          : DEFAULT_FALLBACK_PROJECTS,
      clients: (clientsRes.data || []) as ClientRow[],
      reminders: (remindersRes.data || []) as ReminderRow[],
      webSites: (webSitesRes.data || []) as WebSiteRow[],
      webLeads: (webLeadsRes.data || []) as WebLeadRow[],
      digitalMenuTenantsCount: tenantsRes.count ?? 0,
      serviceRoleConfigured,
      migrationRequired: false,
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to load EXO BRAIN data.";
    return {
      success: false,
      projects: DEFAULT_FALLBACK_PROJECTS,
      clients: [],
      reminders: [],
      webSites: [],
      webLeads: [],
      digitalMenuTenantsCount: 0,
      serviceRoleConfigured,
      error: errorMsg,
    };
  }
}

export interface CreateProjectInput {
  name: string;
  slug: string;
  description?: string;
  category: "saas_product" | "internal_platform" | "client_project";
  productionUrl?: string;
}

export async function createProject(
  input: CreateProjectInput
): Promise<{ success: boolean; project?: ProjectRow; error?: string }> {
  const isAuthed = await isServerAdminAuthenticated();
  if (!isAuthed) return { success: false, error: "Unauthorized." };

  const cleanName = input.name.trim();
  const cleanSlug = input.slug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (!cleanName || !cleanSlug) {
    return { success: false, error: "Project name and slug are required." };
  }

  try {
    const supabase = createAdminServiceClient();
    const { data, error } = await supabase
      .from("brain_projects")
      .insert({
        name: cleanName,
        slug: cleanSlug,
        description: input.description?.trim() || null,
        category: input.category,
        production_url: input.productionUrl?.trim() || null,
        status: "active",
        health_status: "healthy",
      })
      .select()
      .single();

    if (error) return { success: false, error: error.message };
    return { success: true, project: data as ProjectRow };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to create project." };
  }
}

export interface CreateWebSiteInput {
  siteSlug: string;
  siteName: string;
  clientName?: string;
  domain?: string;
  notifyEmail?: string;
}

export async function createWebSiteAccount(
  input: CreateWebSiteInput
): Promise<{ success: boolean; site?: WebSiteRow; error?: string }> {
  const isAuthed = await isServerAdminAuthenticated();
  if (!isAuthed) return { success: false, error: "Unauthorized." };

  const cleanName = input.siteName.trim();
  const cleanSlug = input.siteSlug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (!cleanName || !cleanSlug) {
    return { success: false, error: "Site name and site_slug are required." };
  }

  try {
    const supabase = createAdminServiceClient();
    const { data, error } = await supabase
      .from("web_sites")
      .insert({
        site_slug: cleanSlug,
        site_name: cleanName,
        client_name: input.clientName?.trim() || null,
        domain: input.domain?.trim() || null,
        notify_email: input.notifyEmail?.trim().toLowerCase() || null,
        is_active: true,
      })
      .select()
      .single();

    if (error) return { success: false, error: error.message };
    return { success: true, site: data as WebSiteRow };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to register client website." };
  }
}

export interface CreateClientInput {
  companyName: string;
  contactName: string;
  email: string;
  phone?: string;
  city?: string;
  projectId?: string | null;
  leadId?: string | null;
  planName?: string;
  mrrDollars?: number;
  notes?: string;
}

export async function createClientAccount(
  input: CreateClientInput
): Promise<{ success: boolean; client?: ClientRow; error?: string }> {
  const isAuthed = await isServerAdminAuthenticated();
  if (!isAuthed) return { success: false, error: "Unauthorized." };

  if (!input.companyName.trim() || !input.email.trim()) {
    return { success: false, error: "Company name and email are required." };
  }

  try {
    const supabase = createAdminServiceClient();
    const mrrCents = Math.max(0, Math.round((input.mrrDollars || 0) * 100));

    const { data, error } = await supabase
      .from("brain_clients")
      .insert({
        company_name: input.companyName.trim(),
        contact_name: input.contactName.trim() || input.companyName.trim(),
        email: input.email.trim().toLowerCase(),
        phone: input.phone?.trim() || null,
        city: input.city?.trim() || null,
        project_id: input.projectId && !input.projectId.startsWith("default-") ? input.projectId : null,
        lead_id: input.leadId || null,
        plan_name: input.planName?.trim() || "OrderPoint Monthly ($99)",
        mrr_cents: mrrCents,
        status: "active",
        notes: input.notes?.trim() || null,
      })
      .select()
      .single();

    if (error) return { success: false, error: error.message };

    if (input.leadId) {
      await supabase
        .from("brain_leads")
        .update({ status: "closed" })
        .eq("id", input.leadId);
    }

    return { success: true, client: data as ClientRow };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to create client." };
  }
}

export interface CreateReminderInput {
  title: string;
  description?: string;
  category: "follow_up" | "billing" | "support" | "renewal" | "internal";
  priority: "low" | "normal" | "high" | "urgent";
  dueAt: string;
  notifyChannel: "sms" | "email" | "both" | "in_app";
  projectId?: string | null;
  clientId?: string | null;
  leadId?: string | null;
}

export async function createReminder(
  input: CreateReminderInput
): Promise<{ success: boolean; reminder?: ReminderRow; error?: string }> {
  const isAuthed = await isServerAdminAuthenticated();
  if (!isAuthed) return { success: false, error: "Unauthorized." };

  if (!input.title.trim() || !input.dueAt) {
    return { success: false, error: "Reminder title and due date are required." };
  }

  try {
    const supabase = createAdminServiceClient();
    const { data, error } = await supabase
      .from("brain_reminders")
      .insert({
        title: input.title.trim(),
        description: input.description?.trim() || null,
        category: input.category,
        priority: input.priority,
        due_at: new Date(input.dueAt).toISOString(),
        notify_channel: input.notifyChannel,
        project_id: input.projectId && !input.projectId.startsWith("default-") ? input.projectId : null,
        client_id: input.clientId || null,
        lead_id: input.leadId || null,
        status: "pending",
      })
      .select()
      .single();

    if (error) return { success: false, error: error.message };
    return { success: true, reminder: data as ReminderRow };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to create reminder." };
  }
}

export async function updateReminderStatus(
  id: string,
  status: "pending" | "completed" | "snoozed" | "cancelled"
): Promise<{ success: boolean; error?: string }> {
  const isAuthed = await isServerAdminAuthenticated();
  if (!isAuthed) return { success: false, error: "Unauthorized." };

  try {
    const supabase = createAdminServiceClient();
    const updatePayload: Database["public"]["Tables"]["brain_reminders"]["Update"] = {
      status,
      updated_at: new Date().toISOString(),
      completed_at: status === "completed" ? new Date().toISOString() : null,
    };

    const { error } = await supabase.from("brain_reminders").update(updatePayload).eq("id", id);
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to update reminder." };
  }
}

/**
 * Triggers an immediate operational SMS briefing summarizing due/overdue reminders.
 */
export async function triggerManualMorningBriefingSMS(): Promise<{
  success: boolean;
  messageId?: string;
  count?: number;
  error?: string;
}> {
  const isAuthed = await isServerAdminAuthenticated();
  if (!isAuthed) return { success: false, error: "Unauthorized." };

  try {
    const supabase = createAdminServiceClient();
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const { data: dueReminders, error } = await supabase
      .from("brain_reminders")
      .select("id, title, priority, category, due_at")
      .eq("status", "pending")
      .lte("due_at", endOfToday.toISOString())
      .order("due_at", { ascending: true })
      .limit(8);

    if (error) {
      return { success: false, error: error.message };
    }

    const items = dueReminders || [];
    const lines =
      items.length > 0
        ? items.map((r, idx) => `${idx + 1}. [${r.priority.toUpperCase()}] ${r.title}`).join("\n")
        : "Sin recordatorios vencidos para hoy. Bandeja despejada.";

    const smsBody = `🧠 [EXO BRAIN — RESUMEN OPERATIVO]\n📅 Pendientes de hoy (${items.length}):\n${lines}\n\n🔗 Panel: exoadvancellc.com/admin/leads`;

    const smsRes = await sendCustomAdminSMS(smsBody);
    if (!smsRes.success) {
      return { success: false, error: smsRes.error };
    }

    return { success: true, messageId: smsRes.id, count: items.length };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to dispatch morning briefing SMS.",
    };
  }
}
