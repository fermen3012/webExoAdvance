"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  fetchBrainOverview,
  createProject,
  createClientAccount,
  createReminder,
  createWebSiteAccount,
  updateReminderStatus,
  triggerManualMorningBriefingSMS,
  ProjectRow,
  ClientRow,
  ReminderRow,
  WebSiteRow,
  WebLeadRow,
} from "@/app/actions/brain";
import { LeadWithInteractions } from "@/app/actions/leads";
import {
  Layers,
  Bell,
  Building2,
  Plus,
  CheckCircle2,
  Clock,
  Send,
  ExternalLink,
  AlertTriangle,
  Loader2,
  DollarSign,
  Activity,
  Sparkles,
  Check,
  UserCheck,
  Globe,
  KeyRound,
  Copy,
  Mail,
  Phone,
} from "lucide-react";

interface ExoBrainHubTabProps {
  leads: LeadWithInteractions[];
  onLeadPromoted?: () => void;
}

export function ExoBrainHubTab({ leads, onLeadPromoted }: ExoBrainHubTabProps) {
  const [subView, setSubView] = useState<"reminders" | "projects" | "clients" | "web_leads">("reminders");
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [clients, setClients] = useState<ClientRow[]>([]);
  const [reminders, setReminders] = useState<ReminderRow[]>([]);
  const [webSites, setWebSites] = useState<WebSiteRow[]>([]);
  const [webLeads, setWebLeads] = useState<WebLeadRow[]>([]);
  const [digitalMenuTenantsCount, setDigitalMenuTenantsCount] = useState<number>(0);
  const [serviceRoleConfigured, setServiceRoleConfigured] = useState<boolean>(true);
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Manual SMS Briefing State
  const [isSendingBriefing, setIsSendingBriefing] = useState(false);

  // Reminder Form State
  const [showReminderForm, setShowReminderForm] = useState(false);
  const [remTitle, setRemTitle] = useState("");
  const [remDesc, setRemDesc] = useState("");
  const [remCategory, setRemCategory] = useState<"follow_up" | "billing" | "support" | "renewal" | "internal">("follow_up");
  const [remPriority, setRemPriority] = useState<"low" | "normal" | "high" | "urgent">("high");
  const [remDueAt, setRemDueAt] = useState(() => {
    const d = new Date();
    d.setHours(d.getHours() + 2, 0, 0, 0);
    return d.toISOString().slice(0, 16);
  });
  const [remChannel, setRemChannel] = useState<"sms" | "email" | "both" | "in_app">("sms");
  const [remProjectId, setRemProjectId] = useState<string>("");
  const [remLeadId, setRemLeadId] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Project Form State
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [projName, setProjName] = useState("");
  const [projSlug, setProjSlug] = useState("");
  const [projCategory, setProjCategory] = useState<"saas_product" | "internal_platform" | "client_project">("client_project");
  const [projUrl, setProjUrl] = useState("");
  const [projDesc, setProjDesc] = useState("");

  // Client Form State
  const [showClientForm, setShowClientForm] = useState(false);
  const [selectedPromoteLeadId, setSelectedPromoteLeadId] = useState("");
  const [clientCompany, setClientCompany] = useState("");
  const [clientContact, setClientContact] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientPlan, setClientPlan] = useState("OrderPoint Monthly ($99)");
  const [clientMrr, setClientMrr] = useState("99");
  const [clientProjectId, setClientProjectId] = useState("");

  // Client Web Sites & Multi-Site Leads State
  const [selectedSiteSlug, setSelectedSiteSlug] = useState<string>("all");
  const [showWebSiteForm, setShowWebSiteForm] = useState(false);
  const [siteName, setSiteName] = useState("");
  const [siteSlug, setSiteSlug] = useState("");
  const [siteClientName, setSiteClientName] = useState("");
  const [siteDomain, setSiteDomain] = useState("");
  const [siteNotifyEmail, setSiteNotifyEmail] = useState("");
  const [copiedSnippetSlug, setCopiedSnippetSlug] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    const res = await fetchBrainOverview();
    setIsLoading(false);
    setServiceRoleConfigured(res.serviceRoleConfigured);
    if (res.success) {
      setProjects(res.projects);
      setClients(res.clients);
      setReminders(res.reminders);
      setWebSites(res.webSites || []);
      setWebLeads(res.webLeads || []);
      setDigitalMenuTenantsCount(res.digitalMenuTenantsCount || 0);
      setMigrationRequired(Boolean(res.migrationRequired));
    } else if (res.error) {
      setFeedbackMsg({ type: "error", text: res.error });
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const showToast = (type: "success" | "error", text: string) => {
    setFeedbackMsg({ type, text });
    setTimeout(() => setFeedbackMsg(null), 4500);
  };

  const handleCreateReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!remTitle.trim()) return;
    setIsSubmitting(true);
    const res = await createReminder({
      title: remTitle,
      description: remDesc,
      category: remCategory,
      priority: remPriority,
      dueAt: remDueAt,
      notifyChannel: remChannel,
      projectId: remProjectId || null,
      leadId: remLeadId || null,
    });
    setIsSubmitting(false);

    if (res.success && res.reminder) {
      setReminders((prev) => [res.reminder!, ...prev]);
      setRemTitle("");
      setRemDesc("");
      setShowReminderForm(false);
      showToast("success", "Reminder scheduled in EXO BRAIN.");
    } else {
      showToast("error", res.error || "Could not create reminder.");
    }
  };

  const handleToggleReminder = async (rem: ReminderRow) => {
    const nextStatus = rem.status === "completed" ? "pending" : "completed";
    const res = await updateReminderStatus(rem.id, nextStatus);
    if (res.success) {
      setReminders((prev) =>
        prev.map((r) => (r.id === rem.id ? { ...r, status: nextStatus } : r))
      );
    } else {
      showToast("error", res.error || "Failed to update reminder.");
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projName.trim()) return;
    const slug = projSlug.trim() || projName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    setIsSubmitting(true);
    const res = await createProject({
      name: projName,
      slug,
      category: projCategory,
      productionUrl: projUrl,
      description: projDesc,
    });
    setIsSubmitting(false);

    if (res.success && res.project) {
      setProjects((prev) => [...prev, res.project!]);
      setProjName("");
      setProjSlug("");
      setProjUrl("");
      setProjDesc("");
      setShowProjectForm(false);
      showToast("success", `Project "${res.project.name}" registered in EXO BRAIN.`);
    } else {
      showToast("error", res.error || "Failed to register project.");
    }
  };

  const handleSelectLeadToPromote = (leadId: string) => {
    setSelectedPromoteLeadId(leadId);
    const found = leads.find((l) => l.id === leadId);
    if (found) {
      setClientCompany(found.company || found.full_name);
      setClientContact(found.full_name);
      setClientEmail(found.email);
      setClientPhone(found.phone || "");
    }
  };

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientCompany.trim() || !clientEmail.trim()) return;
    setIsSubmitting(true);
    const res = await createClientAccount({
      companyName: clientCompany,
      contactName: clientContact || clientCompany,
      email: clientEmail,
      phone: clientPhone,
      planName: clientPlan,
      mrrDollars: Number(clientMrr) || 0,
      projectId: clientProjectId || null,
      leadId: selectedPromoteLeadId || null,
    });
    setIsSubmitting(false);

    if (res.success && res.client) {
      setClients((prev) => [res.client!, ...prev]);
      setSelectedPromoteLeadId("");
      setClientCompany("");
      setClientContact("");
      setClientEmail("");
      setClientPhone("");
      setShowClientForm(false);
      showToast("success", `Active client "${res.client.company_name}" onboarded.`);
      if (selectedPromoteLeadId && onLeadPromoted) {
        onLeadPromoted();
      }
    } else {
      showToast("error", res.error || "Failed to create client.");
    }
  };

  const handleSendBriefingSMS = async () => {
    setIsSendingBriefing(true);
    const res = await triggerManualMorningBriefingSMS();
    setIsSendingBriefing(false);
    if (res.success) {
      showToast("success", `Briefing SMS dispatched (${res.count ?? 0} reminders). SID: ${res.messageId}`);
    } else {
      showToast("error", res.error || "Failed to send Briefing SMS.");
    }
  };

  const handleRegisterWebSite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteName.trim()) return;
    const resolvedSlug =
      siteSlug.trim() || siteName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    setIsSubmitting(true);
    const res = await createWebSiteAccount({
      siteName,
      siteSlug: resolvedSlug,
      clientName: siteClientName,
      domain: siteDomain,
      notifyEmail: siteNotifyEmail,
    });
    setIsSubmitting(false);

    if (res.success && res.site) {
      setWebSites((prev) => [...prev, res.site!]);
      setSiteName("");
      setSiteSlug("");
      setSiteClientName("");
      setSiteDomain("");
      setSiteNotifyEmail("");
      setShowWebSiteForm(false);
      showToast("success", `Client site "${res.site.site_slug}" connected to web_leads.`);
    } else {
      showToast("error", res.error || "Failed to register client site.");
    }
  };

  const copyWebLeadsSnippet = (slug: string) => {
    const snippet = `fetch("https://www.exoadvancellc.com/api/web-leads", {\n  method: "POST",\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify({\n    site_slug: "${slug}",\n    full_name: form.name,\n    email: form.email,\n    phone: form.phone,\n    message: form.message\n  })\n});`;
    navigator.clipboard.writeText(snippet);
    setCopiedSnippetSlug(slug);
    setTimeout(() => setCopiedSnippetSlug(null), 2000);
  };

  // Executive KPIs
  const pendingReminders = reminders.filter((r) => r.status === "pending");
  const totalMrrDollars = clients
    .filter((c) => c.status === "active")
    .reduce((sum, c) => sum + (c.mrr_cents || 0) / 100, 0);
  const filteredWebLeads =
    selectedSiteSlug === "all" ? webLeads : webLeads.filter((l) => l.site_slug === selectedSiteSlug);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Service Role Key Config Reminder */}
      {!serviceRoleConfigured && (
        <div className="p-4 rounded-2xl bg-[#1E3A8A]/25 border border-[#00E5FF]/40 flex items-start gap-3 text-xs text-slate-200">
          <KeyRound className="w-4 h-4 text-[#00E5FF] shrink-0 mt-0.5" />
          <div>
            <p className="font-bold font-mono uppercase tracking-wider text-[#00E5FF]">
              ExoadvanceSite Service Role Key Pending
            </p>
            <p className="mt-1 text-slate-300">
              Paste the <code className="bg-black/40 px-1.5 py-0.5 rounded text-[#00E5FF]">SUPABASE_SERVICE_ROLE_KEY</code> from Supabase Project <code className="bg-black/40 px-1.5 py-0.5 rounded">ExoadvanceSite (rkncnrtzoyagjshujory)</code> into <code className="bg-black/40 px-1.5 py-0.5 rounded">.env.local</code> and Vercel Settings to unlock protected reads across <code className="bg-black/40 px-1.5 py-0.5 rounded">brain_*</code> and <code className="bg-black/40 px-1.5 py-0.5 rounded">web_leads</code>.
            </p>
          </div>
        </div>
      )}

      {/* Migration Notice Banner */}
      {migrationRequired && (
        <div className="p-4 rounded-2xl bg-amber-950/30 border border-amber-500/40 flex items-start gap-3 text-xs text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold font-mono uppercase tracking-wider text-amber-300">
              Unified Brain SQL Migration Pending in Supabase
            </p>
            <p className="mt-1 text-amber-200/80">
              Run <code className="bg-black/40 px-1.5 py-0.5 rounded text-[#00E5FF]">supabase/migrations/20261210_exoadvancesite_unified_brain.sql</code> in Supabase SQL Editor.
            </p>
          </div>
        </div>
      )}

      {/* Feedback Toast */}
      {feedbackMsg && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-mono flex items-center justify-between ${
            feedbackMsg.type === "success"
              ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-300"
              : "bg-red-950/40 border-red-500/40 text-red-300"
          }`}
        >
          <span>{feedbackMsg.text}</span>
        </div>
      )}

      {/* Executive CEO Radar Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-[#070B14] border border-white/10">
          <div className="flex items-center justify-between text-[#64748B] font-mono text-[10px] uppercase mb-2">
            <span>Connected Projects</span>
            <Layers className="w-4 h-4 text-[#00E5FF]" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white font-mono">{projects.length}</div>
          <p className="text-[10px] text-emerald-400 font-mono mt-1">
            Digital Menu SaaS Tenants: {digitalMenuTenantsCount}
          </p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#070B14] border border-white/10">
          <div className="flex items-center justify-between text-[#64748B] font-mono text-[10px] uppercase mb-2">
            <span>Active Clients</span>
            <Building2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-300 font-mono">{clients.length}</div>
          <p className="text-[10px] text-slate-400 font-mono mt-1">Unified customer roster</p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#070B14] border border-white/10">
          <div className="flex items-center justify-between text-[#64748B] font-mono text-[10px] uppercase mb-2">
            <span>Recurring MRR</span>
            <DollarSign className="w-4 h-4 text-[#00E5FF]" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white font-mono">
            ${totalMrrDollars.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
          </div>
          <p className="text-[10px] text-slate-400 font-mono mt-1">Monthly contracted base</p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#070B14] border border-amber-500/30">
          <div className="flex items-center justify-between text-amber-300 font-mono text-[10px] uppercase mb-2">
            <span>Pending Reminders</span>
            <Bell className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-300 font-mono">{pendingReminders.length}</div>
          <button
            type="button"
            onClick={handleSendBriefingSMS}
            disabled={isSendingBriefing}
            className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-mono text-[#00E5FF] hover:text-white transition-colors cursor-pointer"
          >
            {isSendingBriefing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
            <span>Send SMS Briefing Now</span>
          </button>
        </div>
      </div>

      {/* Sub-Navigation Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubView("reminders")}
            className={`px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer border ${
              subView === "reminders"
                ? "bg-amber-500/15 border-amber-400/60 text-amber-300"
                : "bg-[#070B14] border-white/10 text-slate-400 hover:text-white"
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Reminders ({pendingReminders.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSubView("projects")}
            className={`px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer border ${
              subView === "projects"
                ? "bg-[#1E3A8A]/60 border-[#00E5FF] text-[#00E5FF]"
                : "bg-[#070B14] border-white/10 text-slate-400 hover:text-white"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Projects ({projects.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSubView("clients")}
            className={`px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer border ${
              subView === "clients"
                ? "bg-emerald-950/60 border-emerald-400/60 text-emerald-300"
                : "bg-[#070B14] border-white/10 text-slate-400 hover:text-white"
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Active Clients ({clients.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSubView("web_leads")}
            className={`px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer border ${
              subView === "web_leads"
                ? "bg-purple-950/60 border-purple-400/60 text-purple-300"
                : "bg-[#070B14] border-white/10 text-slate-400 hover:text-white"
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Client Web Leads ({webLeads.length})</span>
          </button>
        </div>

        {/* Context Action Button */}
        <div>
          {subView === "reminders" && (
            <button
              type="button"
              onClick={() => setShowReminderForm((v) => !v)}
              className="px-3.5 py-2 rounded-xl bg-[#1E3A8A] hover:bg-[#1E3A8A]/80 border border-[#00E5FF] text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#00E5FF]" />
              <span>New Reminder</span>
            </button>
          )}
          {subView === "projects" && (
            <button
              type="button"
              onClick={() => setShowProjectForm((v) => !v)}
              className="px-3.5 py-2 rounded-xl bg-[#1E3A8A] hover:bg-[#1E3A8A]/80 border border-[#00E5FF] text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#00E5FF]" />
              <span>Register Project</span>
            </button>
          )}
          {subView === "clients" && (
            <button
              type="button"
              onClick={() => setShowClientForm((v) => !v)}
              className="px-3.5 py-2 rounded-xl bg-emerald-700/80 hover:bg-emerald-600/80 border border-emerald-400 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Onboard / Promote Client</span>
            </button>
          )}
          {subView === "web_leads" && (
            <button
              type="button"
              onClick={() => setShowWebSiteForm((v) => !v)}
              className="px-3.5 py-2 rounded-xl bg-purple-700/70 hover:bg-purple-600/80 border border-purple-400 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Register Client Site</span>
            </button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="p-12 text-center text-slate-500 font-mono text-xs flex flex-col items-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-[#00E5FF]" />
          <span>Syncing EXO BRAIN state...</span>
        </div>
      ) : (
        <>
          {/* VIEW 1: REMINDERS & FOLLOW-UPS */}
          {subView === "reminders" && (
            <div className="space-y-4">
              {showReminderForm && (
                <form
                  onSubmit={handleCreateReminder}
                  className="p-5 rounded-2xl bg-[#070B14] border border-[#00E5FF]/40 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                >
                  <div className="sm:col-span-2 lg:col-span-3 flex items-center gap-2 text-xs font-mono font-bold text-[#00E5FF] uppercase">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Schedule Automated Reminder (Daily 8:00 AM SMS Briefing)</span>
                  </div>

                  <input
                    type="text"
                    required
                    value={remTitle}
                    onChange={(e) => setRemTitle(e.target.value)}
                    placeholder="Reminder title (e.g. Call Los Chapos Tacos owner)"
                    className="sm:col-span-2 bg-[#0A0F1A] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
                  />

                  <input
                    type="datetime-local"
                    required
                    value={remDueAt}
                    onChange={(e) => setRemDueAt(e.target.value)}
                    className="bg-[#0A0F1A] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-[#00E5FF]"
                  />

                  <select
                    value={remCategory}
                    onChange={(e) => setRemCategory(e.target.value as typeof remCategory)}
                    className="bg-[#0A0F1A] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-[#00E5FF]"
                  >
                    <option value="follow_up">Category: Sales Follow-Up</option>
                    <option value="billing">Category: Billing & Invoice</option>
                    <option value="support">Category: Client Support</option>
                    <option value="renewal">Category: Domain / Renewal</option>
                    <option value="internal">Category: Internal Ops</option>
                  </select>

                  <select
                    value={remPriority}
                    onChange={(e) => setRemPriority(e.target.value as typeof remPriority)}
                    className="bg-[#0A0F1A] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-[#00E5FF]"
                  >
                    <option value="urgent">Priority: Urgent</option>
                    <option value="high">Priority: High</option>
                    <option value="normal">Priority: Normal</option>
                    <option value="low">Priority: Low</option>
                  </select>

                  <select
                    value={remChannel}
                    onChange={(e) => setRemChannel(e.target.value as typeof remChannel)}
                    className="bg-[#0A0F1A] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-[#00E5FF]"
                  >
                    <option value="sms">Notify via: Twilio SMS</option>
                    <option value="both">Notify via: SMS + Email</option>
                    <option value="email">Notify via: Email</option>
                    <option value="in_app">Notify via: Dashboard Only</option>
                  </select>

                  <select
                    value={remProjectId}
                    onChange={(e) => setRemProjectId(e.target.value)}
                    className="bg-[#0A0F1A] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-[#00E5FF]"
                  >
                    <option value="">Link Project (Optional)</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>

                  <select
                    value={remLeadId}
                    onChange={(e) => setRemLeadId(e.target.value)}
                    className="bg-[#0A0F1A] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-[#00E5FF]"
                  >
                    <option value="">Link CRM Lead (Optional)</option>
                    {leads.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.company || l.full_name} ({l.email})
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowReminderForm(false)}
                      className="px-4 py-2 rounded-xl border border-white/10 text-xs text-slate-400 hover:text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-4 py-2 rounded-xl bg-[#00E5FF] text-[#050811] text-xs font-mono font-black uppercase cursor-pointer disabled:opacity-50"
                    >
                      {isSubmitting ? "Saving..." : "Save Reminder"}
                    </button>
                  </div>
                </form>
              )}

              {reminders.length === 0 ? (
                <div className="p-10 rounded-2xl bg-[#070B14] border border-white/5 text-center text-slate-500 font-mono text-xs">
                  No reminders scheduled yet. Click &quot;New Reminder&quot; to schedule follow-ups or billing alerts.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {reminders.map((rem) => {
                    const isDone = rem.status === "completed";
                    const isOverdue = !isDone && new Date(rem.due_at) < new Date();
                    return (
                      <div
                        key={rem.id}
                        className={`p-4 rounded-2xl border flex items-center justify-between gap-4 transition-colors ${
                          isDone
                            ? "bg-[#070B14]/40 border-white/5 opacity-60"
                            : isOverdue
                            ? "bg-red-950/15 border-red-500/30"
                            : "bg-[#070B14] border-white/10"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <button
                            type="button"
                            onClick={() => handleToggleReminder(rem)}
                            className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                              isDone
                                ? "bg-emerald-500 border-emerald-400 text-[#050811]"
                                : "border-slate-600 hover:border-[#00E5FF]"
                            }`}
                            title={isDone ? "Mark pending" : "Mark completed"}
                          >
                            {isDone && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </button>

                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={`text-sm font-bold ${isDone ? "line-through text-slate-500" : "text-white"}`}>
                                {rem.title}
                              </span>
                              <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-slate-300">
                                {rem.category.replace("_", " ")}
                              </span>
                              <span
                                className={`text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded-full border ${
                                  rem.priority === "urgent"
                                    ? "bg-red-950/60 text-red-300 border-red-500/40"
                                    : rem.priority === "high"
                                    ? "bg-amber-950/60 text-amber-300 border-amber-500/40"
                                    : "bg-slate-900 text-slate-400 border-white/10"
                                }`}
                              >
                                {rem.priority}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 mt-1 text-[11px] font-mono text-slate-400">
                              <span className={`inline-flex items-center gap-1 ${isOverdue ? "text-red-400 font-bold" : ""}`}>
                                <Clock className="w-3 h-3" />
                                {new Date(rem.due_at).toLocaleString()}
                              </span>
                              <span>• Channel: {rem.notify_channel.toUpperCase()}</span>
                            </div>
                          </div>
                        </div>

                        {isDone && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* VIEW 2: PROJECTS HUB */}
          {subView === "projects" && (
            <div className="space-y-4">
              {showProjectForm && (
                <form
                  onSubmit={handleCreateProject}
                  className="p-5 rounded-2xl bg-[#070B14] border border-[#00E5FF]/40 grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  <input
                    type="text"
                    required
                    value={projName}
                    onChange={(e) => setProjName(e.target.value)}
                    placeholder="Project Name (e.g. Client SaaS Portal)"
                    className="bg-[#0A0F1A] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
                  />
                  <input
                    type="text"
                    value={projSlug}
                    onChange={(e) => setProjSlug(e.target.value)}
                    placeholder="Slug (auto-generated if empty)"
                    className="bg-[#0A0F1A] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-[#00E5FF]"
                  />
                  <select
                    value={projCategory}
                    onChange={(e) => setProjCategory(e.target.value as typeof projCategory)}
                    className="bg-[#0A0F1A] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-[#00E5FF]"
                  >
                    <option value="saas_product">SaaS Product</option>
                    <option value="client_project">Custom Client Project</option>
                    <option value="internal_platform">Internal Platform</option>
                  </select>
                  <input
                    type="url"
                    value={projUrl}
                    onChange={(e) => setProjUrl(e.target.value)}
                    placeholder="Production URL (https://...)"
                    className="bg-[#0A0F1A] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
                  />
                  <input
                    type="text"
                    value={projDesc}
                    onChange={(e) => setProjDesc(e.target.value)}
                    placeholder="Short description..."
                    className="sm:col-span-2 bg-[#0A0F1A] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
                  />
                  <div className="sm:col-span-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowProjectForm(false)}
                      className="px-4 py-2 rounded-xl border border-white/10 text-xs text-slate-400 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-4 py-2 rounded-xl bg-[#00E5FF] text-[#050811] text-xs font-mono font-black uppercase cursor-pointer"
                    >
                      {isSubmitting ? "Registering..." : "Register Project"}
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map((project) => (
                  <div
                    key={project.id}
                    className="p-5 rounded-2xl bg-[#070B14] border border-white/10 hover:border-[#00E5FF]/40 transition-colors space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-bold text-white">{project.name}</h3>
                          <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded-full bg-emerald-950/60 text-emerald-300 border border-emerald-500/40 inline-flex items-center gap-1">
                            <Activity className="w-2.5 h-2.5" />
                            {project.health_status}
                          </span>
                        </div>
                        <p className="text-[11px] font-mono text-slate-500 mt-0.5">
                          slug: {project.slug} • {project.category.replace("_", " ")}
                        </p>
                      </div>
                      {project.production_url && (
                        <a
                          href={project.production_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-xl bg-white/5 text-slate-400 hover:text-[#00E5FF] transition-colors"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                    {project.description && (
                      <p className="text-xs text-slate-300 leading-relaxed">{project.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW 3: ACTIVE CLIENTS */}
          {subView === "clients" && (
            <div className="space-y-4">
              {showClientForm && (
                <form
                  onSubmit={handleCreateClient}
                  className="p-5 rounded-2xl bg-[#070B14] border border-emerald-500/40 grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-mono uppercase text-emerald-400 mb-1">
                      Promote Existing Lead (Optional 1-Click Autofill)
                    </label>
                    <select
                      value={selectedPromoteLeadId}
                      onChange={(e) => handleSelectLeadToPromote(e.target.value)}
                      className="w-full bg-[#0A0F1A] border border-emerald-500/30 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-400"
                    >
                      <option value="">-- Enter new client manually or select a Lead --</option>
                      {leads.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.company || l.full_name} — {l.email}
                        </option>
                      ))}
                    </select>
                  </div>

                  <input
                    type="text"
                    required
                    value={clientCompany}
                    onChange={(e) => setClientCompany(e.target.value)}
                    placeholder="Company / Restaurant Name"
                    className="bg-[#0A0F1A] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-400"
                  />
                  <input
                    type="text"
                    value={clientContact}
                    onChange={(e) => setClientContact(e.target.value)}
                    placeholder="Owner / Primary Contact"
                    className="bg-[#0A0F1A] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-400"
                  />
                  <input
                    type="email"
                    required
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="Billing / Contact Email"
                    className="bg-[#0A0F1A] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-400"
                  />
                  <input
                    type="text"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="Phone Number"
                    className="bg-[#0A0F1A] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-400"
                  />
                  <input
                    type="text"
                    value={clientPlan}
                    onChange={(e) => setClientPlan(e.target.value)}
                    placeholder="Plan (e.g. OrderPoint Monthly)"
                    className="bg-[#0A0F1A] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-400"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={clientMrr}
                      onChange={(e) => setClientMrr(e.target.value)}
                      placeholder="MRR ($ USD)"
                      className="bg-[#0A0F1A] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-emerald-400"
                    />
                    <select
                      value={clientProjectId}
                      onChange={(e) => setClientProjectId(e.target.value)}
                      className="bg-[#0A0F1A] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-400"
                    >
                      <option value="">Project...</option>
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowClientForm(false)}
                      className="px-4 py-2 rounded-xl border border-white/10 text-xs text-slate-400 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-4 py-2 rounded-xl bg-emerald-400 text-[#050811] text-xs font-mono font-black uppercase cursor-pointer"
                    >
                      {isSubmitting ? "Onboarding..." : "Activate Client"}
                    </button>
                  </div>
                </form>
              )}

              {clients.length === 0 ? (
                <div className="p-10 rounded-2xl bg-[#070B14] border border-white/5 text-center text-slate-500 font-mono text-xs">
                  No active paying clients registered yet. Use &quot;Onboard / Promote Client&quot; to convert a closed lead.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {clients.map((client) => (
                    <div
                      key={client.id}
                      className="p-5 rounded-2xl bg-[#070B14] border border-emerald-500/20 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-white">{client.company_name}</h3>
                          <p className="text-xs text-slate-400 font-mono">
                            {client.contact_name} • {client.email}
                          </p>
                        </div>
                        <span className="text-xs font-mono font-black text-emerald-300 bg-emerald-950/60 border border-emerald-500/40 px-2.5 py-1 rounded-lg">
                          ${((client.mrr_cents || 0) / 100).toFixed(0)}/mo
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-slate-400 pt-1">
                        <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-slate-300">
                          {client.plan_name || "Custom Plan"}
                        </span>
                        {client.phone && <span>📱 {client.phone}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* VIEW 4: MULTI-SITE CLIENT WEB LEADS */}
          {subView === "web_leads" && (
            <div className="space-y-5">
              {showWebSiteForm && (
                <form
                  onSubmit={handleRegisterWebSite}
                  className="p-5 rounded-2xl bg-[#070B14] border border-purple-500/40 grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  <div className="sm:col-span-2 text-xs font-mono font-bold text-purple-300 uppercase flex items-center gap-2">
                    <Globe className="w-3.5 h-3.5" />
                    <span>Connect Client Website to Shared web_leads Hub</span>
                  </div>
                  <input
                    type="text"
                    required
                    value={siteName}
                    onChange={(e) => setSiteName(e.target.value)}
                    placeholder="Website Name (e.g. Bella Napoli Web)"
                    className="bg-[#0A0F1A] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-400"
                  />
                  <input
                    type="text"
                    value={siteSlug}
                    onChange={(e) => setSiteSlug(e.target.value)}
                    placeholder="site_slug (e.g. bella-napoli)"
                    className="bg-[#0A0F1A] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-purple-400"
                  />
                  <input
                    type="text"
                    value={siteClientName}
                    onChange={(e) => setSiteClientName(e.target.value)}
                    placeholder="Client / Business Owner Name"
                    className="bg-[#0A0F1A] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-400"
                  />
                  <input
                    type="text"
                    value={siteDomain}
                    onChange={(e) => setSiteDomain(e.target.value)}
                    placeholder="Domain (e.g. bellanapoli.com)"
                    className="bg-[#0A0F1A] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-400"
                  />
                  <input
                    type="email"
                    value={siteNotifyEmail}
                    onChange={(e) => setSiteNotifyEmail(e.target.value)}
                    placeholder="Notification Email"
                    className="sm:col-span-2 bg-[#0A0F1A] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-400"
                  />
                  <div className="sm:col-span-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowWebSiteForm(false)}
                      className="px-4 py-2 rounded-xl border border-white/10 text-xs text-slate-400 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-4 py-2 rounded-xl bg-purple-400 text-[#050811] text-xs font-mono font-black uppercase cursor-pointer"
                    >
                      {isSubmitting ? "Saving..." : "Connect Site"}
                    </button>
                  </div>
                </form>
              )}

              {/* Registered Client Web Sites */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {webSites.map((site) => (
                  <div
                    key={site.id}
                    className="p-4 rounded-2xl bg-[#070B14] border border-purple-500/20 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">{site.site_name}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-950/60 text-purple-300 border border-purple-500/40">
                          {site.site_slug}
                        </span>
                      </div>
                      <p className="text-[11px] font-mono text-slate-400 mt-1">
                        {site.domain || "Custom Site"} • POST /api/web-leads
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyWebLeadsSnippet(site.site_slug)}
                      className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-purple-500/20 border border-white/10 text-[10px] font-mono text-slate-200 flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      {copiedSnippetSlug === site.site_slug ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 text-purple-300" />
                          <span>Copy API Snippet</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>

              {/* Filter by site_slug */}
              <div className="flex items-center justify-between gap-3 pt-2">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
                  Incoming Client Website Leads ({filteredWebLeads.length})
                </h4>
                <select
                  value={selectedSiteSlug}
                  onChange={(e) => setSelectedSiteSlug(e.target.value)}
                  className="bg-[#0A0F1A] border border-purple-500/30 rounded-xl px-3 py-1.5 text-xs font-mono text-purple-300 focus:outline-none"
                >
                  <option value="all">All Client Sites ({webLeads.length})</option>
                  {webSites.map((s) => (
                    <option key={s.id} value={s.site_slug}>
                      {s.site_name} ({s.site_slug})
                    </option>
                  ))}
                </select>
              </div>

              {filteredWebLeads.length === 0 ? (
                <div className="p-10 rounded-2xl bg-[#070B14] border border-white/5 text-center text-slate-500 font-mono text-xs">
                  No incoming leads in <code className="text-purple-300">web_leads</code> yet. Client sites can POST to <code className="text-[#00E5FF]">/api/web-leads</code> with their <code className="text-purple-300">site_slug</code>.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredWebLeads.map((wl) => (
                    <div
                      key={wl.id}
                      className="p-4 rounded-2xl bg-[#070B14] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-white">{wl.full_name}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-950/60 text-purple-300 border border-purple-500/40">
                            {wl.site_slug}
                          </span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-slate-400">
                            {wl.status}
                          </span>
                        </div>
                        {wl.message && <p className="text-xs text-slate-300">{wl.message}</p>}
                        <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-slate-400">
                          {wl.email && (
                            <span className="inline-flex items-center gap-1">
                              <Mail className="w-3 h-3 text-[#00E5FF]" />
                              {wl.email}
                            </span>
                          )}
                          {wl.phone && (
                            <span className="inline-flex items-center gap-1">
                              <Phone className="w-3 h-3 text-emerald-400" />
                              {wl.phone}
                            </span>
                          )}
                          <span>{new Date(wl.created_at).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
