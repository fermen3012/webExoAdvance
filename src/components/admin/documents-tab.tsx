"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  fetchDocuments,
  createDocument,
  updateDocumentStatus,
  convertQuoteToInvoice,
  deleteDocument,
  BrainDocumentRow,
  DocumentLineItem,
  DocumentPaymentInput,
} from "@/app/actions/documents";
import { DocumentPdfPreview } from "./document-pdf-preview";
import {
  FileText,
  Plus,
  Trash2,
  Printer,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ArrowRightLeft,
  Search,
  DollarSign,
} from "lucide-react";

const SERVICE_PRESETS: Array<{
  label: string;
  item: DocumentLineItem;
}> = [
  {
    label: "OrderPoint — Kiosko Self-Service & Meseras",
    item: {
      title: "OrderPoint — Self-Service Kiosk & Waitstaff Tool",
      description:
        "Operational ordering tool for counter self-service kiosks and mobile waitstaff ordering straight to the kitchen. Works alongside your current checkout system (no billing/payment processing).",
      tags: ["Self-Service Kiosk", "Waitstaff Mobile Tool", "Kitchen Routing", "EN / ES Mode"],
      highlightNote: "",
      qty: 1,
      unitLabel: "Location",
      unitPriceDollars: 450,
    },
  },
  {
    label: "Menú Digital Dinámico — Cloud Hosting & Infraestructura",
    item: {
      title: "Cloud Hosting & Digital Infrastructure",
      description:
        "High-performance cloud hosting with guaranteed 99.9% uptime, fast and secure content delivery to restaurant digital displays, SSL certificate (HTTPS), and automated backups.",
      tags: ["SSL Certificate (HTTPS)", "High-Speed CDN", "Automated Backups", "Technical Support"],
      highlightNote: "",
      qty: 1,
      unitLabel: "",
      unitPriceDollars: 99,
    },
  },
  {
    label: "Menú Digital Dinámico — Instalación por Pantalla",
    item: {
      title: "Installation & Setup per Screen",
      description:
        "Technical installation, on-site/remote configuration, cloud system pairing, optimized visual layout setup for commercial displays, and live operational testing.",
      tags: ["Turnkey Screen Setup", "Cloud Synchronization", "Live Testing"],
      highlightNote: "Subscription: $19.00 USD / month per screen",
      qty: 1,
      unitLabel: "Per screen",
      unitPriceDollars: 150,
    },
  },
  {
    label: "ExoKronos — Control de Horas de Empleados",
    item: {
      title: "ExoKronos — Employee Time & Attendance Control",
      description:
        "Simple digital clock-in/clock-out tracking, live attendance view, overtime tracking, and clean payroll-ready hours reports for your company.",
      tags: ["Clock-In / Out", "Overtime Tracking", "Payroll Reports"],
      highlightNote: "Monthly company plan",
      qty: 1,
      unitLabel: "Company",
      unitPriceDollars: 99,
    },
  },
  {
    label: "Creación de Landing Page de Alta Conversión",
    item: {
      title: "High-Converting Landing Page",
      description:
        "Mobile-first sales landing page crafted to hook customers on the first screen, with direct WhatsApp chat button, lead capture form, SSL, and Google SEO setup.",
      tags: ["Mobile-First Design", "WhatsApp CTA", "Lead Capture Form", "EN / ES Ready"],
      highlightNote: "",
      qty: 1,
      unitLabel: "Project",
      unitPriceDollars: 599,
    },
  },
  {
    label: "Apertura de LLC en Florida",
    item: {
      title: "Florida LLC Formation & Launch Guidance",
      description:
        "Official Florida LLC registration filing, name availability check, step-by-step EIN setup guidance, and direct bilingual support.",
      tags: ["Sunbiz Filing", "EIN Guidance", "Bilingual EN / ES Support"],
      highlightNote: "",
      qty: 1,
      unitLabel: "Company",
      unitPriceDollars: 350,
    },
  },
];

function generateDocNumber(type: "quote" | "invoice", existingCount: number): string {
  const year = new Date().getFullYear();
  const seq = String(existingCount + 17).padStart(3, "0");
  return type === "quote" ? `EST #EXO-${year}-${seq}` : `INV #EXO-${year}-${seq}`;
}

function emptyItem(): DocumentLineItem {
  return {
    title: "",
    description: "",
    tags: [],
    highlightNote: "",
    qty: 1,
    unitLabel: "",
    unitPriceDollars: 0,
  };
}

function formatUSD(cents: number): string {
  return `$${(cents / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function DocumentsTab() {
  const [view, setView] = useState<"list" | "create" | "preview" | "invoice-convert">("list");
  const [documents, setDocuments] = useState<BrainDocumentRow[]>([]);
  const [activeDoc, setActiveDoc] = useState<BrainDocumentRow | null>(null);
  const [quoteToInvoice, setQuoteToInvoice] = useState<BrainDocumentRow | null>(null);
  const [convertPayments, setConvertPayments] = useState<
    Array<{ amountDollars: string; date: string; method: string; note: string }>
  >([]);
  const [isConverting, setIsConverting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [filterType, setFilterType] = useState<"all" | "quote" | "invoice">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Create form state
  const [docType, setDocType] = useState<"quote" | "invoice">("quote");
  const [docNumber, setDocNumber] = useState("");
  const [issueDate, setIssueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [validityDays, setValidityDays] = useState("15");
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [deliveryModel, setDeliveryModel] = useState("Turnkey Implementation");
  const [bannerTitle, setBannerTitle] = useState("");
  const [bannerSubtitle, setBannerSubtitle] = useState("");
  const [bannerBadge, setBannerBadge] = useState("Turnkey Ready to Operate");
  const [items, setItems] = useState<Array<DocumentLineItem & { tagsText: string }>>([
    { ...SERVICE_PRESETS[0].item, tagsText: SERVICE_PRESETS[0].item.tags.join(", ") },
  ]);
  const [taxDollars, setTaxDollars] = useState("0");
  const [recurringNote, setRecurringNote] = useState("");
  const [notesHighlightTitle, setNotesHighlightTitle] = useState("");
  const [notesHighlightBody, setNotesHighlightBody] = useState("");
  const [commercialTermsText, setCommercialTermsText] = useState(
    [
      "Transparent Flat-Rate Pricing: Zero hidden fees or surprise charges.",
      "Validity: All prices are stated in US Dollars (USD) and remain valid for 15 calendar days from the issue date.",
    ].join("\n")
  );
  const [isSaving, setIsSaving] = useState(false);

  const loadDocuments = useCallback(async () => {
    setIsLoading(true);
    const res = await fetchDocuments();
    setIsLoading(false);
    if (res.success) {
      setDocuments(res.documents);
    } else if (res.error) {
      setFeedback({ type: "error", text: res.error });
    }
  }, []);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const openCreateForm = (type: "quote" | "invoice") => {
    setDocType(type);
    setDocNumber(generateDocNumber(type, documents.length));
    setIssueDate(new Date().toISOString().slice(0, 10));
    setDueDate(new Date().toISOString().slice(0, 10));
    setClientName("");
    setClientEmail("");
    setClientPhone("");
    setProjectTitle("");
    setBannerTitle("");
    setBannerSubtitle("");
    setBannerBadge(type === "quote" ? "Turnkey Ready to Operate" : "Official Invoice");
    setItems([{ ...emptyItem(), tagsText: "" }]);
    setTaxDollars("0");
    setRecurringNote("");
    setNotesHighlightTitle("");
    setNotesHighlightBody("");
    setFeedback(null);
    setView("create");
  };

  const handleAddServiceRow = () => {
    setItems((prev) => [...prev, { ...emptyItem(), tagsText: "" }]);
  };

  const handleRemoveServiceRow = (index: number) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  };

  const handleApplyPreset = (index: number, presetLabel: string) => {
    const found = SERVICE_PRESETS.find((p) => p.label === presetLabel);
    if (!found) return;
    setItems((prev) =>
      prev.map((row, i) =>
        i === index
          ? {
              ...found.item,
              tagsText: found.item.tags.join(", "),
            }
          : row
      )
    );
  };

  const updateRowField = (
    index: number,
    field: keyof (DocumentLineItem & { tagsText: string }),
    value: string | number
  ) => {
    setItems((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  };

  const liveSubtotalCents = items.reduce(
    (sum, item) =>
      sum + Math.round((Number(item.unitPriceDollars) || 0) * 100) * Math.max(1, Number(item.qty) || 1),
    0
  );
  const liveTaxCents = Math.max(0, Math.round((Number(taxDollars) || 0) * 100));
  const liveTotalCents = liveSubtotalCents + liveTaxCents;

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedback(null);

    const payloadItems: DocumentLineItem[] = items.map((row) => ({
      title: row.title,
      description: row.description,
      tags: row.tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      highlightNote: row.highlightNote,
      qty: Math.max(1, Number(row.qty) || 1),
      unitLabel: row.unitLabel,
      unitPriceDollars: Math.max(0, Number(row.unitPriceDollars) || 0),
    }));

    const res = await createDocument({
      docType,
      docNumber,
      status: docType === "quote" ? "draft" : "sent",
      issueDate,
      dueDate: docType === "invoice" ? dueDate : null,
      validityDays: Number(validityDays) || 15,
      clientName,
      clientEmail,
      clientPhone,
      projectTitle,
      deliveryModel,
      bannerTitle: bannerTitle || `${projectTitle || "Services"} Proposal`,
      bannerSubtitle: bannerSubtitle || `Tailored solution prepared for ${clientName}.`,
      bannerBadge,
      items: payloadItems,
      taxDollars: Number(taxDollars) || 0,
      recurringNote,
      notesHighlightTitle,
      notesHighlightBody,
      commercialTerms: commercialTermsText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean),
    });

    setIsSaving(false);

    if (res.success && res.document) {
      setDocuments((prev) => [res.document!, ...prev]);
      setActiveDoc(res.document);
      setView("preview");
      setFeedback({
        type: "success",
        text: `${docType === "quote" ? "Cotización" : "Factura"} ${res.document.doc_number} guardada en Supabase.`,
      });
    } else {
      setFeedback({ type: "error", text: res.error || "Error al guardar el documento." });
    }
  };

  const handleStatusChange = async (id: string, status: BrainDocumentRow["status"]) => {
    const res = await updateDocumentStatus(id, status as "draft" | "sent" | "accepted" | "paid" | "overdue" | "cancelled");
    if (res.success) {
      setDocuments((prev) => prev.map((d) => (d.id === id ? { ...d, status } : d)));
    }
  };

  const handleOpenConvertToInvoice = (quote: BrainDocumentRow) => {
    setQuoteToInvoice(quote);
    setConvertPayments([]);
    setFeedback(null);
    setView("invoice-convert");
  };

  const handleAddConvertPaymentRow = (presetAmount?: number, presetNote?: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setConvertPayments((prev) => [
      ...prev,
      {
        amountDollars: presetAmount !== undefined ? presetAmount.toFixed(2) : "",
        date: today,
        method: "Zelle",
        note: presetNote || "",
      },
    ]);
  };

  const handleConfirmConvertToInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteToInvoice) return;
    setIsConverting(true);
    setFeedback(null);

    const parsedPayments: DocumentPaymentInput[] = convertPayments
      .map((p) => ({
        amountDollars: Number(p.amountDollars) || 0,
        date: p.date,
        method: p.method,
        note: p.note,
      }))
      .filter((p) => p.amountDollars > 0);

    const res = await convertQuoteToInvoice(quoteToInvoice.id, parsedPayments);
    setIsConverting(false);

    if (res.success && res.document) {
      setDocuments((prev) => [
        res.document!,
        ...prev.map((d) => (d.id === quoteToInvoice.id ? { ...d, status: "accepted" } : d)),
      ]);
      setActiveDoc(res.document);
      setQuoteToInvoice(null);
      setConvertPayments([]);
      setView("preview");
      setFeedback({
        type: "success",
        text: `Factura ${res.document.doc_number} generada con éxito.`,
      });
    } else {
      setFeedback({ type: "error", text: res.error || "No se pudo convertir a factura." });
    }
  };

  const handleDocumentUpdated = (updated: BrainDocumentRow) => {
    setActiveDoc(updated);
    setDocuments((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
  };

  const handleDelete = async (id: string) => {
    const res = await deleteDocument(id);
    if (res.success) {
      setDocuments((prev) => prev.filter((d) => d.id !== id));
    }
  };

  // RENDER 1: PDF PREVIEW VIEW
  if (view === "preview" && activeDoc) {
    return (
      <DocumentPdfPreview
        doc={activeDoc}
        onBack={() => setView("list")}
        onDocumentUpdated={handleDocumentUpdated}
      />
    );
  }

  // RENDER 1.5: FULL-PAGE CONVERT QUOTE TO INVOICE WITH PARTIAL PAYMENTS
  if (view === "invoice-convert" && quoteToInvoice) {
    const totalCents = quoteToInvoice.total_cents || 0;
    const paidDraftCents = convertPayments.reduce(
      (sum, p) => sum + Math.max(0, Math.round((Number(p.amountDollars) || 0) * 100)),
      0
    );
    const balanceDraftCents = Math.max(0, totalCents - paidDraftCents);

    return (
      <div className="space-y-5 animate-in fade-in duration-200">
        <div className="bg-[#070B14] border border-white/10 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setQuoteToInvoice(null);
              setView("list");
            }}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 inline-flex items-center gap-2 text-xs font-mono font-bold text-slate-200 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#00E5FF]" />
            <span>Volver a la lista</span>
          </button>
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
            Facturar Cotización &amp; Pagos Parciales
          </span>
        </div>

        {feedback?.type === "error" && (
          <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/40 text-xs font-mono text-red-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
        )}

        <form onSubmit={handleConfirmConvertToInvoice} className="space-y-5">
          {/* Quote Summary */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#070B14] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#00E5FF]">
                Cotización Origen: {quoteToInvoice.doc_number}
              </div>
              <h3 className="text-xl font-black text-white">{quoteToInvoice.client_name}</h3>
              <p className="text-xs font-mono text-slate-400">
                {quoteToInvoice.project_title || "Exo Advance Services"}
              </p>
            </div>
            <div className="sm:text-right">
              <div className="text-[10px] font-mono uppercase text-slate-400">Total a Facturar</div>
              <div className="text-3xl font-black text-[#00E5FF] font-mono">
                {formatUSD(totalCents)}
              </div>
            </div>
          </div>

          {/* Partial Payments Builder */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#070B14] border border-emerald-500/30 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-mono font-bold uppercase tracking-wider text-emerald-300">
                  Pagos Parciales / Anticipos (Opcional)
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Agrega uno o varios abonos si el cliente ya pagó una parte, o déjalo vacío para facturar el 100% pendiente.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleAddConvertPaymentRow(Math.round(totalCents / 2) / 100, "Anticipo 50%")
                  }
                  className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-mono text-slate-200 cursor-pointer"
                >
                  + 50% ({formatUSD(Math.round(totalCents / 2))})
                </button>
                <button
                  type="button"
                  onClick={() => handleAddConvertPaymentRow(totalCents / 100, "Pago Total 100%")}
                  className="px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-xs font-mono text-emerald-300 cursor-pointer"
                >
                  + 100% ({formatUSD(totalCents)})
                </button>
                <button
                  type="button"
                  onClick={() => handleAddConvertPaymentRow()}
                  className="px-3 py-2 rounded-xl bg-[#1E3A8A] hover:bg-[#1E3A8A]/80 border border-[#00E5FF] text-xs font-mono font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-[#00E5FF]" />
                  <span>Agregar Pago Parcial</span>
                </button>
              </div>
            </div>

            {convertPayments.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#0A0F1A] border border-dashed border-white/15 text-xs font-mono text-slate-400 text-center">
                Sin pagos parciales registrados todavía. Se emitirá la factura por el monto completo ({formatUSD(totalCents)}).
              </div>
            ) : (
              <div className="space-y-3">
                {convertPayments.map((row, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-[#0A0F1A] border border-white/10 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                  >
                    <div className="sm:col-span-3">
                      <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                        Monto Abonado ($)
                      </label>
                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        required
                        value={row.amountDollars}
                        onChange={(e) =>
                          setConvertPayments((prev) =>
                            prev.map((r, i) =>
                              i === idx ? { ...r, amountDollars: e.target.value } : r
                            )
                          )
                        }
                        placeholder="0.00"
                        className="w-full bg-[#070B14] border border-emerald-500/40 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-400"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                        Método de Pago
                      </label>
                      <select
                        value={row.method}
                        onChange={(e) =>
                          setConvertPayments((prev) =>
                            prev.map((r, i) => (i === idx ? { ...r, method: e.target.value } : r))
                          )
                        }
                        className="w-full bg-[#070B14] border border-white/15 rounded-lg px-2.5 py-2 text-xs text-white font-mono focus:outline-none"
                      >
                        <option value="Zelle">Zelle</option>
                        <option value="Cash">Cash / Efectivo</option>
                        <option value="Card">Card / Tarjeta</option>
                        <option value="Bank Transfer">Transferencia</option>
                        <option value="Check">Check / Cheque</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                        Fecha
                      </label>
                      <input
                        type="date"
                        value={row.date}
                        onChange={(e) =>
                          setConvertPayments((prev) =>
                            prev.map((r, i) => (i === idx ? { ...r, date: e.target.value } : r))
                          )
                        }
                        className="w-full bg-[#070B14] border border-white/15 rounded-lg px-2.5 py-2 text-xs text-white font-mono focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                        Nota / Concepto
                      </label>
                      <input
                        type="text"
                        value={row.note}
                        onChange={(e) =>
                          setConvertPayments((prev) =>
                            prev.map((r, i) => (i === idx ? { ...r, note: e.target.value } : r))
                          )
                        }
                        placeholder="Ej: Anticipo inicial"
                        className="w-full bg-[#070B14] border border-white/15 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          setConvertPayments((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-950/40 cursor-pointer"
                        title="Quitar abono"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Live Balance Summary */}
            <div className="pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-[#0A0F1A] border border-white/10">
                <span className="text-[10px] font-mono uppercase text-slate-400">Total Factura</span>
                <div className="text-xl font-black text-white font-mono mt-0.5">
                  {formatUSD(totalCents)}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-500/30">
                <span className="text-[10px] font-mono uppercase text-emerald-400">Total Abonado</span>
                <div className="text-xl font-black text-emerald-300 font-mono mt-0.5">
                  {formatUSD(paidDraftCents)}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#1E3A8A]/25 border border-[#00E5FF]/40">
                <span className="text-[10px] font-mono uppercase text-[#00E5FF]">Saldo Pendiente</span>
                <div className="text-xl font-black text-[#00E5FF] font-mono mt-0.5">
                  {formatUSD(balanceDraftCents)}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setQuoteToInvoice(null);
                  setView("list");
                }}
                className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-mono font-bold text-slate-300 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isConverting}
                className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#050811] text-xs font-mono font-black uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 shadow-[0_0_20px_rgba(16,185,129,0.3)]"
              >
                {isConverting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Generando Factura...</span>
                  </>
                ) : (
                  <>
                    <Printer className="w-4 h-4" />
                    <span>Emitir Factura y Ver PDF</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  }

  // RENDER 2: FULL-PAGE CREATE FORM
  if (view === "create") {
    return (
      <div className="space-y-5 animate-in fade-in duration-200">
        <div className="bg-[#070B14] border border-white/10 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setView("list")}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 inline-flex items-center gap-2 text-xs font-mono font-bold text-slate-200 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#00E5FF]" />
            <span>Volver a la lista</span>
          </button>
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#00E5FF]">
            {docType === "quote" ? "Nueva Cotización Oficial" : "Nueva Factura Oficial"}
          </span>
        </div>

        {feedback?.type === "error" && (
          <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/40 text-xs font-mono text-red-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
        )}

        <form onSubmit={handleCreateSubmit} className="space-y-6">
          {/* Document Meta & Client Info */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#070B14] border border-white/10 space-y-4">
            <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-[#00E5FF]">
              1. Datos del Cliente y Documento
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                  Tipo de Documento
                </label>
                <select
                  value={docType}
                  onChange={(e) => {
                    const nextType = e.target.value as "quote" | "invoice";
                    setDocType(nextType);
                    setDocNumber(generateDocNumber(nextType, documents.length));
                    setBannerBadge(
                      nextType === "quote" ? "Turnkey Ready to Operate" : "Official Invoice"
                    );
                  }}
                  className="w-full bg-[#0A0F1A] border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
                >
                  <option value="quote">Cotización (Quote)</option>
                  <option value="invoice">Factura (Invoice)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                  Número
                </label>
                <input
                  type="text"
                  required
                  value={docNumber}
                  onChange={(e) => setDocNumber(e.target.value)}
                  className="w-full bg-[#0A0F1A] border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-[#00E5FF]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                  Fecha de Emisión
                </label>
                <input
                  type="date"
                  required
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  className="w-full bg-[#0A0F1A] border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-[#00E5FF]"
                />
              </div>

              {docType === "quote" ? (
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                    Validez (Días)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={validityDays}
                    onChange={(e) => setValidityDays(e.target.value)}
                    className="w-full bg-[#0A0F1A] border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-[#00E5FF]"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                    Fecha de Vencimiento
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full bg-[#0A0F1A] border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-[#00E5FF]"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                  Nombre del Cliente *
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Ej: Rancho Mexicano Restaurant"
                  className="w-full bg-[#0A0F1A] border border-[#00E5FF]/40 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00E5FF]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                  Teléfono del Cliente (Opcional)
                </label>
                <input
                  type="text"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="(813) 555-0199"
                  className="w-full bg-[#0A0F1A] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00E5FF]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                  Correo del Cliente (Opcional)
                </label>
                <input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="cliente@restaurante.com"
                  className="w-full bg-[#0A0F1A] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00E5FF]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                  Nombre del Proyecto
                </label>
                <input
                  type="text"
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  placeholder="Ej: Cloud Hosting & Per-Screen Installation"
                  className="w-full bg-[#0A0F1A] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00E5FF]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                  Modelo de Entrega
                </label>
                <input
                  type="text"
                  value={deliveryModel}
                  onChange={(e) => setDeliveryModel(e.target.value)}
                  className="w-full bg-[#0A0F1A] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
                />
              </div>
            </div>
          </div>

          {/* Dynamic Services List */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#070B14] border border-white/10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-[#00E5FF]">
                2. Servicios a Ofrecer ({items.length})
              </h3>

              <button
                type="button"
                onClick={handleAddServiceRow}
                className="px-4 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/60 text-emerald-300 text-xs font-mono font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Agregar Servicio</span>
              </button>
            </div>

            <div className="space-y-4">
              {items.map((row, idx) => {
                const rowSub =
                  (Number(row.unitPriceDollars) || 0) * Math.max(1, Number(row.qty) || 1);
                return (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[#0A0F1A] border border-white/10 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-black text-[#00E5FF] bg-[#00E5FF]/10 border border-[#00E5FF]/30 px-2 py-0.5 rounded">
                          #{String(idx + 1).padStart(2, "0")}
                        </span>
                        <select
                          defaultValue=""
                          onChange={(e) => {
                            if (e.target.value) handleApplyPreset(idx, e.target.value);
                          }}
                          className="bg-[#070B14] border border-white/15 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-300 focus:outline-none focus:border-[#00E5FF]"
                        >
                          <option value="">⚡ Cargar servicio predefinido...</option>
                          {SERVICE_PRESETS.map((p) => (
                            <option key={p.label} value={p.label}>
                              {p.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono font-bold text-white">
                          Subtotal: ${rowSub.toFixed(2)}
                        </span>
                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveServiceRow(idx)}
                            className="p-1.5 rounded-lg text-red-400 hover:bg-red-950/50 cursor-pointer"
                            title="Quitar servicio"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      <div className="sm:col-span-6">
                        <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                          Servicio / Título *
                        </label>
                        <input
                          type="text"
                          required
                          value={row.title}
                          onChange={(e) => updateRowField(idx, "title", e.target.value)}
                          placeholder="Ej: Cloud Hosting & Digital Infrastructure"
                          className="w-full bg-[#070B14] border border-white/15 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                          Cantidad
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={row.qty}
                          onChange={(e) => updateRowField(idx, "qty", Number(e.target.value) || 1)}
                          className="w-full bg-[#070B14] border border-white/15 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-[#00E5FF]"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                          Unidad (Opcional)
                        </label>
                        <input
                          type="text"
                          value={row.unitLabel || ""}
                          onChange={(e) => updateRowField(idx, "unitLabel", e.target.value)}
                          placeholder="Per screen"
                          className="w-full bg-[#070B14] border border-white/15 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                          Precio Unit. ($)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={row.unitPriceDollars}
                          onChange={(e) =>
                            updateRowField(idx, "unitPriceDollars", Number(e.target.value) || 0)
                          }
                          className="w-full bg-[#070B14] border border-white/15 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-[#00E5FF]"
                        />
                      </div>

                      <div className="sm:col-span-12">
                        <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                          Descripción / Alcance
                        </label>
                        <textarea
                          rows={2}
                          value={row.description}
                          onChange={(e) => updateRowField(idx, "description", e.target.value)}
                          placeholder="Describe qué incluye este servicio..."
                          className="w-full bg-[#070B14] border border-white/15 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
                        />
                      </div>

                      <div className="sm:col-span-6">
                        <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                          Etiquetas con Check (separadas por coma)
                        </label>
                        <input
                          type="text"
                          value={row.tagsText}
                          onChange={(e) => updateRowField(idx, "tagsText", e.target.value)}
                          placeholder="SSL Certificate, High-Speed CDN, Technical Support"
                          className="w-full bg-[#070B14] border border-white/15 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
                        />
                      </div>

                      <div className="sm:col-span-6">
                        <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                          Nota destacada / Suscripción (Opcional)
                        </label>
                        <input
                          type="text"
                          value={row.highlightNote || ""}
                          onChange={(e) => updateRowField(idx, "highlightNote", e.target.value)}
                          placeholder="Ej: Subscription: $19.00 USD / month per screen"
                          className="w-full bg-[#070B14] border border-white/15 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleAddServiceRow}
              className="w-full py-3 rounded-xl border border-dashed border-[#00E5FF]/50 hover:border-[#00E5FF] bg-[#00E5FF]/5 hover:bg-[#00E5FF]/10 text-[#00E5FF] text-xs font-mono font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Agregar Otro Servicio</span>
            </button>
          </div>

          {/* Notes, Taxes & Live Total */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 p-5 rounded-2xl bg-[#070B14] border border-white/10 space-y-3">
              <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-[#00E5FF]">
                3. Notas Comerciales (Opcional)
              </h3>
              <input
                type="text"
                value={notesHighlightTitle}
                onChange={(e) => setNotesHighlightTitle(e.target.value)}
                placeholder="Título nota destacada (ej: Monthly Subscription per Screen)"
                className="w-full bg-[#0A0F1A] border border-white/15 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
              />
              <textarea
                rows={2}
                value={notesHighlightBody}
                onChange={(e) => setNotesHighlightBody(e.target.value)}
                placeholder="Detalle de nota destacada en recuadro amarillo..."
                className="w-full bg-[#0A0F1A] border border-white/15 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
              />
              <textarea
                rows={3}
                value={commercialTermsText}
                onChange={(e) => setCommercialTermsText(e.target.value)}
                placeholder="Un término comercial por línea..."
                className="w-full bg-[#0A0F1A] border border-white/15 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
              />
              <input
                type="text"
                value={recurringNote}
                onChange={(e) => setRecurringNote(e.target.value)}
                placeholder="Nota roja debajo del total (ej: * Note: A monthly subscription of $19.00/mo applies per screen.)"
                className="w-full bg-[#0A0F1A] border border-white/15 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
              />
            </div>

            <div className="lg:col-span-5 p-5 rounded-2xl bg-[#070B14] border border-[#00E5FF]/35 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-white">
                  Resumen de Total
                </h3>
                <div className="flex items-center justify-between text-xs font-mono text-slate-300">
                  <span>Subtotal:</span>
                  <span className="font-bold text-white">{formatUSD(liveSubtotalCents)}</span>
                </div>
                <div className="flex items-center justify-between gap-3 text-xs font-mono text-slate-300">
                  <span>Taxes / Additional Fees ($):</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={taxDollars}
                    onChange={(e) => setTaxDollars(e.target.value)}
                    className="w-28 bg-[#0A0F1A] border border-white/15 rounded-lg px-2.5 py-1.5 text-right text-xs text-white font-mono focus:outline-none focus:border-[#00E5FF]"
                  />
                </div>
                <div className="pt-3 border-t border-white/15 flex items-baseline justify-between">
                  <span className="text-xs font-mono font-bold uppercase text-slate-300">
                    TOTAL ({docType === "quote" ? "QUOTE" : "INVOICE"}):
                  </span>
                  <span className="text-3xl font-black text-[#00E5FF] font-mono">
                    {formatUSD(liveTotalCents)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="w-full py-3.5 px-5 rounded-xl bg-[#00E5FF] hover:bg-[#00E5FF]/90 text-[#050811] text-xs font-mono font-black uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shadow-[0_0_25px_rgba(0,229,255,0.3)]"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Guardando...</span>
                  </>
                ) : (
                  <>
                    <Printer className="w-4 h-4" />
                    <span>Guardar y Ver PDF</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  }

  // RENDER 3: LIST VIEW
  const filteredDocs = documents.filter((d) => {
    const matchesType = filterType === "all" || d.doc_type === filterType;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      d.client_name.toLowerCase().includes(q) ||
      d.doc_number.toLowerCase().includes(q) ||
      (d.project_title && d.project_title.toLowerCase().includes(q));
    return matchesType && matchesSearch;
  });

  const quotesCount = documents.filter((d) => d.doc_type === "quote").length;
  const invoicesCount = documents.filter((d) => d.doc_type === "invoice").length;
  const paidTotalCents = documents.reduce((sum, d) => {
    if (d.doc_type !== "invoice") return sum;
    if ((d.amount_paid_cents || 0) > 0) return sum + (d.amount_paid_cents || 0);
    if (d.status === "paid") return sum + (d.total_cents || 0);
    return sum;
  }, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Feedback */}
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

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-[#070B14] border border-white/10">
          <span className="text-[10px] font-mono uppercase text-slate-400">Cotizaciones</span>
          <div className="text-3xl font-black text-[#00E5FF] font-mono mt-1">{quotesCount}</div>
        </div>
        <div className="p-5 rounded-2xl bg-[#070B14] border border-white/10">
          <span className="text-[10px] font-mono uppercase text-slate-400">Facturas</span>
          <div className="text-3xl font-black text-white font-mono mt-1">{invoicesCount}</div>
        </div>
        <div className="p-5 rounded-2xl bg-[#070B14] border border-emerald-500/30">
          <span className="text-[10px] font-mono uppercase text-emerald-400 flex items-center gap-1">
            <DollarSign className="w-3 h-3" /> Total Cobrado (Paid)
          </span>
          <div className="text-3xl font-black text-emerald-300 font-mono mt-1">
            {formatUSD(paidTotalCents)}
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="p-4 rounded-2xl bg-[#070B14] border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar cliente o número..."
              className="w-full bg-[#0A0F1A] border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as "all" | "quote" | "invoice")}
            className="bg-[#0A0F1A] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 font-mono focus:outline-none"
          >
            <option value="all">Todos ({documents.length})</option>
            <option value="quote">Cotizaciones ({quotesCount})</option>
            <option value="invoice">Facturas ({invoicesCount})</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openCreateForm("quote")}
            className="px-4 py-2.5 rounded-xl bg-[#1E3A8A] hover:bg-[#1E3A8A]/80 border border-[#00E5FF] text-white text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#00E5FF]" />
            <span>Nueva Cotización</span>
          </button>
          <button
            type="button"
            onClick={() => openCreateForm("invoice")}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Factura</span>
          </button>
        </div>
      </div>

      {/* Documents List */}
      {isLoading ? (
        <div className="p-12 text-center text-slate-400 font-mono text-xs flex flex-col items-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-[#00E5FF]" />
          <span>Cargando cotizaciones y facturas...</span>
        </div>
      ) : filteredDocs.length === 0 ? (
        <div className="p-12 rounded-2xl bg-[#070B14] border border-white/10 text-center space-y-2">
          <FileText className="w-8 h-8 text-[#00E5FF]/50 mx-auto" />
          <p className="text-sm font-bold text-white">No hay cotizaciones ni facturas todavía</p>
          <p className="text-xs text-slate-400">
            Pulsa &quot;Nueva Cotización&quot; o &quot;Nueva Factura&quot; para generar tu primer PDF oficial.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredDocs.map((doc) => {
            const isQuote = doc.doc_type === "quote";
            return (
              <div
                key={doc.id}
                className="p-4 sm:p-5 rounded-2xl bg-[#070B14] border border-white/10 hover:border-[#00E5FF]/40 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full border ${
                        isQuote
                          ? "bg-[#1E3A8A]/50 text-[#00E5FF] border-[#00E5FF]/40"
                          : "bg-emerald-950/60 text-emerald-300 border-emerald-500/40"
                      }`}
                    >
                      {isQuote ? "QUOTE" : "INVOICE"}
                    </span>
                    <span className="text-sm font-black text-white font-mono">
                      {doc.doc_number}
                    </span>
                    <span className="text-sm font-bold text-slate-200">— {doc.client_name}</span>
                  </div>
                  <p className="text-xs text-slate-400 font-mono">
                    {doc.project_title || "Exo Advance Services"} • Emisión: {doc.issue_date}
                  </p>
                  {!isQuote && (doc.amount_paid_cents || 0) > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-mono">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-950/60 border border-emerald-500/40 text-emerald-300">
                        Abonado: {formatUSD(doc.amount_paid_cents || 0)}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-amber-950/50 border border-amber-500/40 text-amber-300">
                        Saldo: {formatUSD(Math.max(0, (doc.total_cents || 0) - (doc.amount_paid_cents || 0)))}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-lg font-black text-[#00E5FF] font-mono mr-2">
                    {formatUSD(doc.total_cents || 0)}
                  </span>

                  <select
                    value={doc.status}
                    onChange={(e) => handleStatusChange(doc.id, e.target.value)}
                    className="bg-[#0A0F1A] border border-white/15 rounded-lg px-2.5 py-1.5 text-[11px] font-mono text-slate-200 focus:outline-none"
                  >
                    <option value="draft">Draft</option>
                    <option value="sent">Sent</option>
                    <option value="accepted">Accepted</option>
                    <option value="paid">Paid</option>
                    <option value="overdue">Overdue</option>
                    <option value="cancelled">Cancelled</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveDoc(doc);
                      setView("preview");
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-[#00E5FF] hover:bg-[#00E5FF]/90 text-[#050811] text-xs font-mono font-black inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Ver / PDF</span>
                  </button>

                  {isQuote && (
                    <button
                      type="button"
                      onClick={() => handleOpenConvertToInvoice(doc)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-300 text-xs font-mono font-bold inline-flex items-center gap-1 cursor-pointer"
                      title="Convertir cotización a factura con opción de pagos parciales"
                    >
                      <ArrowRightLeft className="w-3.5 h-3.5" />
                      <span>Facturar</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDelete(doc.id)}
                    className="p-2 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-950/40 transition-colors cursor-pointer"
                    title="Eliminar"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
