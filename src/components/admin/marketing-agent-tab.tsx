"use client";

import React, { useState, useEffect, useCallback } from "react";
import type { LeadWithInteractions } from "@/app/actions/leads";
import {
  generateMarketingAssets,
  fetchMarketingCampaigns,
  saveMarketingCampaign,
  updateMarketingCampaignStatus,
  deleteMarketingCampaign,
  BrainMarketingCampaignRow,
  MarketingServiceSlug,
  MarketingChannel,
  MarketingLanguage,
  GeneratedMarketingKit,
  AdCopyVariant,
  ReelScript,
  FollowupTouch,
} from "@/app/actions/marketing";
import {
  Megaphone,
  Sparkles,
  Copy,
  Check,
  Video,
  MessageCircle,
  Link2,
  BookmarkPlus,
  Trash2,
  Loader2,
  MapPin,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
  FolderOpen,
} from "lucide-react";

interface MarketingAgentTabProps {
  leads: LeadWithInteractions[];
}

const SERVICES: Array<{ slug: MarketingServiceSlug; label: string }> = [
  { slug: "orderpoint", label: "OrderPoint (Kiosko + Cocina · API Toast/Clover)" },
  { slug: "digital-menu-boards", label: "Menú Digital Dinámico (Pantallas TV + App)" },
  { slug: "exokronos", label: "ExoKronos (Control de Horas de Empleados)" },
  { slug: "landing-pages", label: "Landing Pages (Web Móvil + WhatsApp + SEO)" },
  { slug: "florida-llc", label: "Apertura de LLC en Florida (Sunbiz + EIN)" },
];

const CHANNELS: Array<{ id: MarketingChannel; label: string }> = [
  { id: "facebook_ads", label: "Facebook Ads" },
  { id: "instagram_reels", label: "Instagram / Reels" },
  { id: "whatsapp_broadcast", label: "WhatsApp Directo" },
  { id: "google_ads", label: "Google Ads" },
];

const FLORIDA_CITIES = [
  "Tampa, FL",
  "New Port Richey, FL",
  "Clearwater, FL",
  "St. Petersburg, FL",
  "Orlando, FL",
];

function cleanPhoneDigits(phone?: string | null): string {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `1${digits}`;
  return digits;
}

export function MarketingAgentTab({ leads }: MarketingAgentTabProps) {
  // Generator controls
  const [serviceSlug, setServiceSlug] = useState<MarketingServiceSlug>("orderpoint");
  const [channel, setChannel] = useState<MarketingChannel>("facebook_ads");
  const [targetCity, setTargetCity] = useState("New Port Richey, FL");
  const [language, setLanguage] = useState<MarketingLanguage>("en");
  const [campaignName, setCampaignName] = useState("");
  const [customAngle, setCustomAngle] = useState("");

  // Active kit & sub-section
  const [activeSection, setActiveSection] = useState<
    "ads" | "reels" | "whatsapp" | "campaigns"
  >("ads");
  const [kit, setKit] = useState<GeneratedMarketingKit | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // WhatsApp lead personalization
  const [selectedLeadId, setSelectedLeadId] = useState<string>("");
  const [customProspectName, setCustomProspectName] = useState("");
  const [customProspectPhone, setCustomProspectPhone] = useState("");

  // Saved campaigns
  const [campaigns, setCampaigns] = useState<BrainMarketingCampaignRow[]>([]);
  const [isLoadingCampaigns, setIsLoadingCampaigns] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Feedback & copy state
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadCampaigns = useCallback(async () => {
    setIsLoadingCampaigns(true);
    const res = await fetchMarketingCampaigns();
    setIsLoadingCampaigns(false);
    if (res.success) {
      setCampaigns(res.campaigns);
    }
  }, []);

  useEffect(() => {
    loadCampaigns();
  }, [loadCampaigns]);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
    } catch {
      setFeedback({ type: "error", text: "No se pudo copiar al portapapeles." });
    }
  };

  const handleGenerate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setIsGenerating(true);
    setFeedback(null);
    const res = await generateMarketingAssets({
      serviceSlug,
      channel,
      targetCity,
      language,
      campaignName,
      customAngle,
    });
    setIsGenerating(false);

    if (res.success && res.kit) {
      setKit(res.kit);
      setFeedback({
        type: "success",
        text: res.kit.usedAi
          ? "Kit de marketing generado con IA y link UTM listo."
          : "Kit de marketing generado con plantillas de alta conversión y link UTM.",
      });
    } else {
      setFeedback({
        type: "error",
        text: res.error || "No se pudo generar el kit de marketing.",
      });
    }
  };

  const handleSaveCampaign = async () => {
    if (!kit) return;
    const svcLabel = SERVICES.find((s) => s.slug === serviceSlug)?.label.split("(")[0].trim() || serviceSlug;
    const resolvedName =
      campaignName.trim() || `${svcLabel} — ${targetCity} (${language.toUpperCase()})`;

    setIsSaving(true);
    setFeedback(null);
    const res = await saveMarketingCampaign({
      name: resolvedName,
      serviceSlug,
      channel,
      targetCity,
      language,
      utmUrl: kit.utmUrl,
      adCopies: kit.adCopies,
      reelScript: kit.reelScript,
      followupSequence: kit.followupSequence,
      notes: customAngle || undefined,
    });
    setIsSaving(false);

    if (res.success && res.campaign) {
      setCampaigns((prev) => [res.campaign!, ...prev]);
      setCampaignName("");
      setFeedback({
        type: "success",
        text: `Campaña "${res.campaign.name}" guardada en Supabase.`,
      });
    } else {
      setFeedback({ type: "error", text: res.error || "Error al guardar campaña." });
    }
  };

  const handleStatusChange = async (
    id: string,
    status: "draft" | "active" | "paused" | "completed"
  ) => {
    const res = await updateMarketingCampaignStatus(id, status);
    if (res.success) {
      setCampaigns((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    }
  };

  const handleDeleteCampaign = async (id: string) => {
    const res = await deleteMarketingCampaign(id);
    if (res.success) {
      setCampaigns((prev) => prev.filter((c) => c.id !== id));
    }
  };

  const handleLoadSavedCampaign = (c: BrainMarketingCampaignRow) => {
    setServiceSlug((c.service_slug as MarketingServiceSlug) || "orderpoint");
    setChannel((c.channel as MarketingChannel) || "facebook_ads");
    setTargetCity(c.target_city || "Tampa Bay, FL");
    setLanguage((c.language as MarketingLanguage) || "en");
    setKit({
      utmUrl: c.utm_url,
      adCopies: Array.isArray(c.ad_copies) ? (c.ad_copies as unknown as AdCopyVariant[]) : [],
      reelScript: (c.reel_script || {}) as unknown as ReelScript,
      followupSequence: Array.isArray(c.followup_sequence)
        ? (c.followup_sequence as unknown as FollowupTouch[])
        : [],
      usedAi: false,
    });
    setActiveSection("ads");
    setFeedback({ type: "success", text: `Campaña "${c.name}" cargada en el visor.` });
  };

  // Resolve WhatsApp prospect personalization
  const selectedLead = leads.find((l) => l.id === selectedLeadId);
  const prospectName = (
    selectedLead?.full_name ||
    customProspectName ||
    "[Nombre]"
  ).trim();
  const prospectPhoneDigits = cleanPhoneDigits(
    selectedLead?.phone || customProspectPhone
  );

  const personalizeMessage = (msg: string) =>
    msg.replace(/\[Nombre\]|\[Name\]/g, prospectName);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Feedback banner */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-mono flex items-center gap-2 ${
            feedback.type === "success"
              ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-300"
              : "bg-red-950/40 border-red-500/40 text-red-300"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* 1. Campaign Generator Control Panel */}
      <form
        onSubmit={handleGenerate}
        className="p-5 sm:p-6 rounded-2xl bg-[#070B14] border border-white/10 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[#00E5FF] font-mono text-[10px] uppercase tracking-widest">
              <Megaphone className="w-3.5 h-3.5" />
              <span>EXO GROWTH // AGENTE DE MARKETING</span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-white mt-0.5">
              Genera Anuncios, Reels, Seguimientos WhatsApp y Links UTM
            </h2>
          </div>

          {kit && (
            <button
              type="button"
              onClick={handleSaveCampaign}
              disabled={isSaving}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isSaving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <BookmarkPlus className="w-3.5 h-3.5" />
              )}
              <span>Guardar Campaña</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="sm:col-span-2">
            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
              Servicio a Promocionar
            </label>
            <select
              value={serviceSlug}
              onChange={(e) => setServiceSlug(e.target.value as MarketingServiceSlug)}
              className="w-full bg-[#0A0F1A] border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
            >
              {SERVICES.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
              Canal Principal
            </label>
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value as MarketingChannel)}
              className="w-full bg-[#0A0F1A] border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
            >
              {CHANNELS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
              Idioma de Campaña
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as MarketingLanguage)}
              className="w-full bg-[#0A0F1A] border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
            >
              <option value="es">Español (Comunidad Latina FL)</option>
              <option value="en">English (US Market)</option>
              <option value="bilingual">Bilingüe (EN / ES)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 items-end">
          <div>
            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
              Ciudad / Zona Objetivo
            </label>
            <div className="relative">
              <MapPin className="w-3.5 h-3.5 text-[#00E5FF] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={targetCity}
                onChange={(e) => setTargetCity(e.target.value)}
                placeholder="Ej: New Port Richey, FL"
                className="w-full bg-[#0A0F1A] border border-white/15 rounded-xl pl-8 pr-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
              />
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {FLORIDA_CITIES.map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => setTargetCity(city)}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-mono border cursor-pointer transition-colors ${
                    targetCity === city
                      ? "bg-[#1E3A8A] border-[#00E5FF] text-white"
                      : "bg-white/5 border-white/10 text-slate-400 hover:text-white"
                  }`}
                >
                  {city.replace(", FL", "")}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
              Nombre de Campaña (Opcional)
            </label>
            <input
              type="text"
              value={campaignName}
              onChange={(e) => setCampaignName(e.target.value)}
              placeholder="Ej: Pasco Restaurantes Enero"
              className="w-full bg-[#0A0F1A] border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00E5FF]"
            />
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
              Oferta o Gancho Extra (Opcional)
            </label>
            <input
              type="text"
              value={customAngle}
              onChange={(e) => setCustomAngle(e.target.value)}
              placeholder="Ej: Demo presencial gratis de 10 min"
              className="w-full bg-[#0A0F1A] border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00E5FF]"
            />
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] font-mono text-slate-400">
            Regla activa: OrderPoint siempre se promociona como herramienta de control, kiosko y cocina (con API Toast/Clover), nunca como POS.
          </p>
          <button
            type="submit"
            disabled={isGenerating}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#00E5FF] hover:bg-[#00E5FF]/90 text-[#050811] text-xs font-mono font-black uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 shadow-[0_0_20px_rgba(0,229,255,0.25)]"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generando Kit...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generar Campaña con Agente</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* 2. Module Sub-Navigation */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveSection("ads")}
          className={`px-4 py-2.5 rounded-xl font-mono text-xs font-bold uppercase inline-flex items-center gap-2 border cursor-pointer transition-colors ${
            activeSection === "ads"
              ? "bg-[#1E3A8A] border-[#00E5FF] text-white"
              : "bg-[#070B14] border-white/10 text-slate-400 hover:text-white"
          }`}
        >
          <Megaphone className="w-3.5 h-3.5 text-[#00E5FF]" />
          <span>Anuncios Ads (3)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection("reels")}
          className={`px-4 py-2.5 rounded-xl font-mono text-xs font-bold uppercase inline-flex items-center gap-2 border cursor-pointer transition-colors ${
            activeSection === "reels"
              ? "bg-[#1E3A8A] border-[#00E5FF] text-white"
              : "bg-[#070B14] border-white/10 text-slate-400 hover:text-white"
          }`}
        >
          <Video className="w-3.5 h-3.5 text-[#00E5FF]" />
          <span>Guion Reel 30s</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection("whatsapp")}
          className={`px-4 py-2.5 rounded-xl font-mono text-xs font-bold uppercase inline-flex items-center gap-2 border cursor-pointer transition-colors ${
            activeSection === "whatsapp"
              ? "bg-[#1E3A8A] border-[#00E5FF] text-white"
              : "bg-[#070B14] border-white/10 text-slate-400 hover:text-white"
          }`}
        >
          <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
          <span>Seguimiento WhatsApp</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection("campaigns")}
          className={`px-4 py-2.5 rounded-xl font-mono text-xs font-bold uppercase inline-flex items-center gap-2 border cursor-pointer transition-colors ${
            activeSection === "campaigns"
              ? "bg-[#1E3A8A] border-[#00E5FF] text-white"
              : "bg-[#070B14] border-white/10 text-slate-400 hover:text-white"
          }`}
        >
          <Link2 className="w-3.5 h-3.5 text-amber-300" />
          <span>Campañas y UTM ({campaigns.length})</span>
        </button>
      </div>

      {/* Tracked UTM Bar when a kit is generated */}
      {kit && activeSection !== "campaigns" && (
        <div className="p-3.5 rounded-xl bg-[#070B14] border border-[#00E5FF]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="min-w-0">
            <span className="text-[10px] font-mono uppercase text-[#00E5FF] font-bold">
              Link con Tracking UTM para tus anuncios:
            </span>
            <p className="text-xs font-mono text-slate-200 truncate mt-0.5">{kit.utmUrl}</p>
          </div>
          <button
            type="button"
            onClick={() => handleCopy("utm", kit.utmUrl)}
            className="px-3.5 py-2 rounded-lg bg-[#1E3A8A]/60 hover:bg-[#1E3A8A] border border-[#00E5FF]/50 text-xs font-mono font-bold text-white inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            {copiedKey === "utm" ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-[#00E5FF]" />
            )}
            <span>{copiedKey === "utm" ? "Copiado" : "Copiar Link UTM"}</span>
          </button>
        </div>
      )}

      {/* 3. Section Content */}
      {activeSection !== "campaigns" && !kit ? (
        <div className="p-10 rounded-2xl bg-[#070B14] border border-white/10 text-center space-y-2.5">
          <Megaphone className="w-9 h-9 text-[#00E5FF]/60 mx-auto" />
          <p className="text-sm font-bold text-white">
            Elige un servicio, ciudad e idioma y pulsa &quot;Generar Campaña con Agente&quot;
          </p>
          <p className="text-xs text-slate-400 max-w-lg mx-auto">
            Obtendrás 3 anuncios listos para Facebook/Instagram Ads, un guion de Reel de 30s para grabar con el celular, secuencia de 3 mensajes en WhatsApp y link UTM rastreable.
          </p>
        </div>
      ) : activeSection === "ads" && kit ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {kit.adCopies.map((ad, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-[#070B14] border border-white/10 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#1E3A8A]/50 border border-[#00E5FF]/40 text-[#00E5FF]">
                    Opción {idx + 1} · {ad.angle}
                  </span>
                  <span className="text-[10px] font-mono text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded">
                    {ad.ctaButton}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] font-mono uppercase text-slate-500">Título (Headline):</span>
                  <h3 className="text-sm font-black text-white mt-0.5">{ad.headline}</h3>
                </div>

                <div>
                  <span className="text-[10px] font-mono uppercase text-slate-500">Texto del Anuncio:</span>
                  <p className="text-xs text-slate-300 whitespace-pre-line leading-relaxed mt-1 bg-[#0A0F1A] p-3 rounded-xl border border-white/10">
                    {ad.primaryText}
                  </p>
                </div>

                <div className="text-[11px] text-slate-400 space-y-1.5">
                  <p>
                    <strong className="text-slate-200">Segmentación:</strong> {ad.audienceTip}
                  </p>
                  <p>
                    <strong className="text-slate-200">Idea Visual / Foto:</strong> {ad.visualPrompt}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  handleCopy(`ad_${idx}`, `${ad.headline}\n\n${ad.primaryText}`)
                }
                className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-mono font-bold text-white inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {copiedKey === `ad_${idx}` ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#00E5FF]" />
                )}
                <span>{copiedKey === `ad_${idx}` ? "Anuncio Copiado" : "Copiar Anuncio Completo"}</span>
              </button>
            </div>
          ))}
        </div>
      ) : activeSection === "reels" && kit ? (
        <div className="p-5 sm:p-6 rounded-2xl bg-[#070B14] border border-white/10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-mono uppercase text-[#00E5FF] font-bold">
                Guion Corto Grabable con Celular (30 Segundos)
              </span>
              <h3 className="text-lg font-black text-white mt-0.5">{kit.reelScript.title}</h3>
            </div>
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  "reel_full",
                  `${kit.reelScript.title}\n\n[0-3s HOOK]: ${kit.reelScript.hook0to3s}\n[3-20s DEMO]: ${kit.reelScript.demo3to20s}\n[20-30s CTA]: ${kit.reelScript.cta20to30s}\n[TEXTO EN PANTALLA]: ${kit.reelScript.onScreenText}`
                )
              }
              className="px-4 py-2 rounded-xl bg-[#1E3A8A]/60 hover:bg-[#1E3A8A] border border-[#00E5FF]/50 text-xs font-mono font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copiedKey === "reel_full" ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-[#00E5FF]" />
              )}
              <span>{copiedKey === "reel_full" ? "Guion Copiado" : "Copiar Guion Completo"}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-[#0A0F1A] border border-white/10 space-y-1.5">
              <span className="text-[10px] font-mono font-bold uppercase text-amber-300">
                0–3s · Gancho Inicial
              </span>
              <p className="text-xs text-slate-200 leading-relaxed">{kit.reelScript.hook0to3s}</p>
            </div>
            <div className="p-4 rounded-xl bg-[#0A0F1A] border border-white/10 space-y-1.5">
              <span className="text-[10px] font-mono font-bold uppercase text-[#00E5FF]">
                3–20s · Toma de Demo
              </span>
              <p className="text-xs text-slate-200 leading-relaxed">{kit.reelScript.demo3to20s}</p>
            </div>
            <div className="p-4 rounded-xl bg-[#0A0F1A] border border-white/10 space-y-1.5">
              <span className="text-[10px] font-mono font-bold uppercase text-emerald-400">
                20–30s · Llamado a la Acción
              </span>
              <p className="text-xs text-slate-200 leading-relaxed">{kit.reelScript.cta20to30s}</p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#0A0F1A] border border-white/10 text-xs font-mono text-slate-300">
            <strong className="text-[#00E5FF]">Texto fijo en pantalla:</strong>{" "}
            {kit.reelScript.onScreenText}
          </div>
        </div>
      ) : activeSection === "whatsapp" && kit ? (
        <div className="space-y-4">
          {/* Lead / Prospect Selector */}
          <div className="p-4 rounded-2xl bg-[#070B14] border border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                Personalizar con Lead del CRM
              </label>
              <select
                value={selectedLeadId}
                onChange={(e) => setSelectedLeadId(e.target.value)}
                className="w-full bg-[#0A0F1A] border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
              >
                <option value="">-- Escribir nombre manual --</option>
                {leads.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.full_name} {l.company ? `(${l.company})` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                Nombre del Prospecto
              </label>
              <input
                type="text"
                disabled={Boolean(selectedLead)}
                value={selectedLead ? selectedLead.full_name : customProspectName}
                onChange={(e) => setCustomProspectName(e.target.value)}
                placeholder="Ej: Carlos / Taquería El Sol"
                className="w-full bg-[#0A0F1A] border border-white/15 rounded-xl px-3 py-2 text-xs text-white disabled:opacity-60 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                Teléfono WhatsApp (Opcional)
              </label>
              <input
                type="text"
                disabled={Boolean(selectedLead)}
                value={selectedLead ? selectedLead.phone || "" : customProspectPhone}
                onChange={(e) => setCustomProspectPhone(e.target.value)}
                placeholder="(813) 555-0199"
                className="w-full bg-[#0A0F1A] border border-white/15 rounded-xl px-3 py-2 text-xs text-white disabled:opacity-60 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {kit.followupSequence.map((touch, idx) => {
              const personalized = personalizeMessage(touch.message);
              const waHref = prospectPhoneDigits
                ? `https://wa.me/${prospectPhoneDigits}?text=${encodeURIComponent(personalized)}`
                : `https://wa.me/?text=${encodeURIComponent(personalized)}`;

              return (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-[#070B14] border border-white/10 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono font-bold uppercase text-emerald-300">
                      {touch.dayLabel}
                    </span>
                    <p className="text-[11px] text-slate-400">{touch.goal}</p>
                    <p className="text-xs text-slate-200 leading-relaxed bg-[#0A0F1A] p-3.5 rounded-xl border border-white/10 whitespace-pre-line">
                      {personalized}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(`wa_${idx}`, personalized)}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-mono font-bold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {copiedKey === `wa_${idx}` ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-[#00E5FF]" />
                      )}
                      <span>{copiedKey === `wa_${idx}` ? "Copiado" : "Copiar"}</span>
                    </button>

                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold inline-flex items-center justify-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Enviar</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Saved Campaigns & UTM Tracking List */
        <div className="space-y-3">
          {isLoadingCampaigns ? (
            <div className="p-10 text-center text-xs font-mono text-slate-400 flex flex-col items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-[#00E5FF]" />
              <span>Cargando campañas guardadas...</span>
            </div>
          ) : campaigns.length === 0 ? (
            <div className="p-10 rounded-2xl bg-[#070B14] border border-white/10 text-center space-y-2">
              <Link2 className="w-8 h-8 text-[#00E5FF]/50 mx-auto" />
              <p className="text-sm font-bold text-white">No hay campañas guardadas todavía</p>
              <p className="text-xs text-slate-400">
                Genera una campaña arriba y pulsa &quot;Guardar Campaña&quot; para almacenar tus copys y enlaces UTM.
              </p>
            </div>
          ) : (
            campaigns.map((c) => (
              <div
                key={c.id}
                className="p-4 sm:p-5 rounded-2xl bg-[#070B14] border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-[#1E3A8A]/50 border border-[#00E5FF]/40 text-[#00E5FF]">
                      {c.channel.replace("_", " ")}
                    </span>
                    <span className="text-sm font-black text-white">{c.name}</span>
                  </div>
                  <p className="text-xs font-mono text-slate-400">
                    {c.target_city} · {c.language.toUpperCase()} · {c.service_slug}
                  </p>
                  <p className="text-[11px] font-mono text-[#00E5FF] truncate">{c.utm_url}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    value={c.status}
                    onChange={(e) =>
                      handleStatusChange(
                        c.id,
                        e.target.value as "draft" | "active" | "paused" | "completed"
                      )
                    }
                    className="bg-[#0A0F1A] border border-white/15 rounded-lg px-2.5 py-1.5 text-[11px] font-mono text-slate-200 focus:outline-none"
                  >
                    <option value="draft">Draft</option>
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                    <option value="completed">Completed</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => handleCopy(`camp_${c.id}`, c.utm_url)}
                    className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-mono text-white inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedKey === `camp_${c.id}` ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#00E5FF]" />
                    )}
                    <span>UTM</span>
                  </button>

                  <a
                    href={c.utm_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 hover:text-white"
                    title="Probar enlace UTM"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={() => handleLoadSavedCampaign(c)}
                    className="px-3 py-1.5 rounded-xl bg-[#00E5FF] hover:bg-[#00E5FF]/90 text-[#050811] text-xs font-mono font-black inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>Abrir</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteCampaign(c.id)}
                    className="p-2 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-950/40 transition-colors cursor-pointer"
                    title="Eliminar campaña"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
