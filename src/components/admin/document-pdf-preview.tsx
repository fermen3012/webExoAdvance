"use client";

import React, { useState } from "react";
import {
  BrainDocumentRow,
  DocumentLineItem,
  DocumentPayment,
  addDocumentPayment,
  removeDocumentPayment,
} from "@/app/actions/documents";
import {
  ArrowLeft,
  Printer,
  Check,
  Zap,
  Pin,
  Star,
  Globe,
  Plus,
  Trash2,
  DollarSign,
  Loader2,
} from "lucide-react";

interface DocumentPdfPreviewProps {
  doc: BrainDocumentRow;
  onBack: () => void;
  onDocumentUpdated?: (updated: BrainDocumentRow) => void;
}

function formatUSD(cents: number): string {
  return `$${(cents / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatLongDate(dateStr?: string | null, isEs = false): string {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString(isEs ? "es-ES" : "en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function DocumentPdfPreview({
  doc,
  onBack,
  onDocumentUpdated,
}: DocumentPdfPreviewProps) {
  const isQuote = doc.doc_type === "quote";
  const detectedEs =
    doc.doc_number.toUpperCase().startsWith("COT") ||
    doc.doc_number.toUpperCase().startsWith("FAC") ||
    /sitio web|menú|propuesta|llave en mano/i.test(
      `${doc.project_title || ""} ${doc.banner_title || ""} ${doc.delivery_model || ""}`
    );

  const [pdfLang, setPdfLang] = useState<"en" | "es">(detectedEs ? "es" : "en");
  const isEs = pdfLang === "es";

  // Partial payment inline panel state (invoices only)
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [payAmount, setPayAmount] = useState("");
  const [payDate, setPayDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [payMethod, setPayMethod] = useState("Zelle");
  const [payNote, setPayNote] = useState("");
  const [isSavingPayment, setIsSavingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const items: DocumentLineItem[] = Array.isArray(doc.items)
    ? (doc.items as unknown as DocumentLineItem[])
    : [];
  const terms: string[] = Array.isArray(doc.commercial_terms)
    ? (doc.commercial_terms as unknown as string[])
    : [];
  const payments: DocumentPayment[] = Array.isArray(doc.payments)
    ? (doc.payments as unknown as DocumentPayment[])
    : [];

  const totalCents = doc.total_cents || 0;
  const amountPaidCents =
    payments.length > 0
      ? payments.reduce((sum, p) => sum + (Number(p.amountCents) || 0), 0)
      : doc.amount_paid_cents || 0;
  const balanceDueCents = Math.max(0, totalCents - amountPaidCents);
  const hasPartialPayments = !isQuote && (payments.length > 0 || amountPaidCents > 0);

  const handlePrintPdf = () => {
    window.print();
  };

  const handleAddPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(payAmount);
    if (!numericAmount || numericAmount <= 0) {
      setPaymentError("Ingresa un monto válido mayor a $0.00.");
      return;
    }
    setIsSavingPayment(true);
    setPaymentError(null);
    const res = await addDocumentPayment(doc.id, {
      amountDollars: numericAmount,
      date: payDate,
      method: payMethod,
      note: payNote,
    });
    setIsSavingPayment(false);
    if (res.success && res.document) {
      onDocumentUpdated?.(res.document);
      setPayAmount("");
      setPayNote("");
      setShowPaymentForm(false);
    } else {
      setPaymentError(res.error || "No se pudo registrar el pago parcial.");
    }
  };

  const handleRemovePayment = async (paymentId: string) => {
    setIsSavingPayment(true);
    setPaymentError(null);
    const res = await removeDocumentPayment(doc.id, paymentId);
    setIsSavingPayment(false);
    if (res.success && res.document) {
      onDocumentUpdated?.(res.document);
    } else {
      setPaymentError(res.error || "No se pudo eliminar el pago.");
    }
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Top Action Bar (hidden when printing PDF) */}
      <div className="print:hidden bg-[#070B14] border border-white/10 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 inline-flex items-center gap-2 text-xs font-mono font-bold text-slate-200 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#00E5FF]" />
            <span>Volver a Cotizaciones y Facturas</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* PDF Language Selector (EN / ES) */}
            <div className="inline-flex items-center rounded-xl bg-[#0A0F1A] border border-white/15 p-1">
              <span className="px-2 text-[10px] font-mono text-slate-400 inline-flex items-center gap-1">
                <Globe className="w-3.5 h-3.5 text-[#00E5FF]" />
                <span className="hidden sm:inline">Idioma PDF:</span>
              </span>
              <button
                type="button"
                onClick={() => setPdfLang("en")}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                  pdfLang === "en"
                    ? "bg-[#1E3A8A] text-white border border-[#00E5FF]/60"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                EN · English
              </button>
              <button
                type="button"
                onClick={() => setPdfLang("es")}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                  pdfLang === "es"
                    ? "bg-[#1E3A8A] text-white border border-[#00E5FF]/60"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                ES · Español
              </button>
            </div>

            {!isQuote && (
              <button
                type="button"
                onClick={() => setShowPaymentForm((prev) => !prev)}
                className="px-3.5 py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-400/50 text-emerald-300 text-xs font-mono font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
              >
                <DollarSign className="w-4 h-4" />
                <span>{showPaymentForm ? "Cerrar Abonos" : "Pagos Parciales"}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handlePrintPdf}
              className="px-5 py-2.5 rounded-xl bg-[#00E5FF] hover:bg-[#00E5FF]/90 text-[#050811] text-xs font-mono font-black uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(0,229,255,0.3)]"
            >
              <Printer className="w-4 h-4" />
              <span>Descargar PDF ({pdfLang.toUpperCase()})</span>
            </button>
          </div>
        </div>

        {/* Inline Partial Payments Manager (Invoices only, hidden on print) */}
        {!isQuote && showPaymentForm && (
          <div className="pt-3 border-t border-white/10 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-emerald-300 font-bold uppercase">
                Control de Pagos Parciales / Abonos
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-slate-400">
                  Total: <strong className="text-white">{formatUSD(totalCents)}</strong>
                </span>
                <span className="text-emerald-400">
                  Abonado: <strong>{formatUSD(amountPaidCents)}</strong>
                </span>
                <span className="text-amber-300">
                  Saldo: <strong>{formatUSD(balanceDueCents)}</strong>
                </span>
              </div>
            </div>

            {payments.length > 0 && (
              <div className="space-y-1.5">
                {payments.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#0A0F1A] border border-white/10 text-xs font-mono"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-slate-200">
                      <span className="text-emerald-400 font-bold">{formatUSD(p.amountCents)}</span>
                      <span className="text-slate-500">•</span>
                      <span>{p.method}</span>
                      <span className="text-slate-500">•</span>
                      <span className="text-slate-400">{p.date}</span>
                      {p.note && <span className="text-slate-400">({p.note})</span>}
                    </div>
                    <button
                      type="button"
                      disabled={isSavingPayment}
                      onClick={() => handleRemovePayment(p.id)}
                      className="p-1 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-950/40 cursor-pointer"
                      title="Eliminar pago"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {paymentError && (
              <p className="text-xs font-mono text-red-400">{paymentError}</p>
            )}

            <form onSubmit={handleAddPayment} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-3">
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  placeholder="Monto USD (ej. 150)"
                  className="w-full bg-[#0A0F1A] border border-emerald-500/40 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-400"
                />
              </div>
              <div className="sm:col-span-2">
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value)}
                  className="w-full bg-[#0A0F1A] border border-white/15 rounded-xl px-2.5 py-2 text-xs text-white font-mono focus:outline-none"
                >
                  <option value="Zelle">Zelle</option>
                  <option value="Cash">Cash / Efectivo</option>
                  <option value="Card">Card / Tarjeta</option>
                  <option value="Bank Transfer">Transferencia</option>
                  <option value="Check">Check / Cheque</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <input
                  type="date"
                  value={payDate}
                  onChange={(e) => setPayDate(e.target.value)}
                  className="w-full bg-[#0A0F1A] border border-white/15 rounded-xl px-2.5 py-2 text-xs text-white font-mono focus:outline-none"
                />
              </div>
              <div className="sm:col-span-3">
                <input
                  type="text"
                  value={payNote}
                  onChange={(e) => setPayNote(e.target.value)}
                  placeholder="Nota (ej. Anticipo 50%)"
                  className="w-full bg-[#0A0F1A] border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={isSavingPayment}
                  className="w-full h-full min-h-[36px] px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#050811] text-xs font-mono font-black uppercase inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  {isSavingPayment ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>Abonar</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {balanceDueCents > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-mono text-slate-400 uppercase">Atajos:</span>
                <button
                  type="button"
                  onClick={() => {
                    setPayAmount(((balanceDueCents / 2) / 100).toFixed(2));
                    setPayNote(isEs ? "Anticipo 50%" : "50% Deposit");
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-[11px] font-mono text-slate-200 cursor-pointer"
                >
                  50% ({formatUSD(Math.round(balanceDueCents / 2))})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPayAmount((balanceDueCents / 100).toFixed(2));
                    setPayNote(isEs ? "Liquidación de saldo" : "Final Balance Payment");
                  }}
                  className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-[11px] font-mono text-emerald-300 cursor-pointer"
                >
                  Saldar 100% ({formatUSD(balanceDueCents)})
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Print CSS — isolates ONLY the white paper document on Letter sheet */}
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #exo-printable-document,
          #exo-printable-document * {
            visibility: visible !important;
          }
          #exo-printable-document {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 18px 24px !important;
            box-shadow: none !important;
            border: none !important;
            border-radius: 0 !important;
            background: #FFFFFF !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          @page {
            size: letter portrait;
            margin: 0.25in;
          }
        }
      `}</style>

      {/* Executive Light-Theme Document Canvas (Matches Reference PDF) */}
      <div className="overflow-x-auto pb-4">
        <div
          id="exo-printable-document"
          className="mx-auto w-full max-w-[850px] bg-white text-[#0F172A] rounded-2xl shadow-[0_25px_70px_rgba(0,0,0,0.65)] border border-slate-200 p-7 sm:p-10 font-sans"
          style={{ WebkitPrintColorAdjust: "exact", printColorAdjust: "exact" }}
        >
          {/* 1. HEADER */}
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200">
            <div className="flex items-center gap-4">
              <img
                src="/exo-logo-transparent.png"
                alt="Exo Advance LLC"
                className="w-14 h-14 object-contain shrink-0"
              />
              <div className="border-l-2 border-slate-200 pl-4">
                <div className="text-2xl font-black tracking-tight text-[#0B162C] leading-none">
                  EXO <span className="text-[#2563EB]">ADVANCE</span>
                </div>
                <div className="text-[10px] font-bold tracking-[0.14em] text-slate-500 uppercase mt-1.5">
                  {isEs
                    ? "SOLUCIONES DIGITALES • WEB, CLOUD Y TECNOLOGÍA"
                    : "DIGITAL SOLUTIONS • WEB, CLOUD & RESTAURANT TECH"}
                </div>
              </div>
            </div>

            <div className="text-right ml-auto">
              <span
                className={`inline-block px-3.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider border ${
                  isQuote
                    ? "bg-blue-50 text-[#2563EB] border-blue-200"
                    : "bg-emerald-50 text-emerald-700 border-emerald-200"
                }`}
              >
                {isQuote
                  ? isEs
                    ? "PRESUPUESTO OFICIAL"
                    : "OFFICIAL QUOTE"
                  : isEs
                  ? "FACTURA OFICIAL"
                  : "OFFICIAL INVOICE"}
              </span>
              <div className="text-2xl font-black text-[#0B162C] tracking-tight mt-2">
                {doc.doc_number}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                {isEs ? "Fecha de Emisión:" : "Issue Date:"} {formatLongDate(doc.issue_date, isEs)}
              </div>
            </div>
          </div>

          {/* 2. ISSUED BY / PREPARED FOR */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-[#2563EB] mb-1">
                {isEs ? "EMITIDO POR" : "ISSUED BY"}
              </div>
              <div className="text-base font-extrabold text-[#0B162C]">
                Exo Advance LLC
              </div>
              <div className="text-xs text-slate-600 mt-1.5 space-y-0.5 leading-relaxed">
                <p>
                  <strong className="text-slate-800">{isEs ? "Representante:" : "Representative:"}</strong> {doc.rep_name}
                </p>
                <p>
                  <strong className="text-slate-800">{isEs ? "Teléfono / WhatsApp:" : "Phone / WhatsApp:"}</strong> {doc.rep_phone}
                </p>
                <p>
                  <strong className="text-slate-800">Email:</strong> {doc.rep_email}
                </p>
                <p>
                  <strong className="text-slate-800">{isEs ? "Ubicación:" : "Location:"}</strong> {doc.rep_location}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-[#2563EB] mb-1">
                {isQuote ? (isEs ? "PREPARADO PARA" : "PREPARED FOR") : isEs ? "FACTURADO A" : "BILLED TO"}
              </div>
              <div className="text-base font-extrabold text-[#0B162C]">
                {doc.client_name}
              </div>
              <div className="text-xs text-slate-600 mt-1.5 space-y-0.5 leading-relaxed">
                {doc.project_title && (
                  <p>
                    <strong className="text-slate-800">{isEs ? "Proyecto:" : "Project:"}</strong> {doc.project_title}
                  </p>
                )}
                {doc.client_email && (
                  <p>
                    <strong className="text-slate-800">Email:</strong> {doc.client_email}
                  </p>
                )}
                {doc.client_phone && (
                  <p>
                    <strong className="text-slate-800">{isEs ? "Teléfono:" : "Phone:"}</strong> {doc.client_phone}
                  </p>
                )}
                <p>
                  <strong className="text-slate-800">{isEs ? "Modalidad:" : "Delivery Model:"}</strong>{" "}
                  {doc.delivery_model || (isEs ? "Desarrollo Llave en Mano" : "Turnkey Implementation")}
                </p>
                <p>
                  <strong className="text-slate-800">
                    {isQuote
                      ? isEs
                        ? "Vigencia de Cotización:"
                        : "Quote Validity:"
                      : isEs
                      ? "Fecha Límite:"
                      : "Due Date:"}
                  </strong>{" "}
                  {isQuote
                    ? isEs
                      ? `${doc.validity_days} días naturales`
                      : `${doc.validity_days} calendar days`
                    : formatLongDate(doc.due_date || doc.issue_date, isEs)}
                </p>
                <p>
                  <strong className="text-slate-800">{isEs ? "Moneda:" : "Currency:"}</strong>{" "}
                  {isEs ? `Dólares Estadounidenses (${doc.currency})` : `United States Dollars (${doc.currency})`}
                </p>
              </div>
            </div>
          </div>

          {/* 3. DARK NAVY PROPOSAL BANNER */}
          <div className="mt-5 rounded-xl bg-[#0F172A] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
            <div className="max-w-lg">
              <div className="text-sm font-extrabold text-white">
                {doc.banner_title || `${doc.project_title || "Services"} Proposal`}
              </div>
              {doc.banner_subtitle && (
                <div className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                  {doc.banner_subtitle}
                </div>
              )}
            </div>
            {doc.banner_badge && (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-bold text-amber-300 bg-amber-500/10 border border-amber-400/50 shrink-0">
                <Zap className="w-3.5 h-3.5 text-amber-300" />
                {doc.banner_badge}
              </span>
            )}
          </div>

          {/* 4. SERVICES TABLE */}
          <div className="mt-5 rounded-xl border border-slate-200 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase tracking-wider text-slate-600">
                  <th className="py-2.5 px-3 w-12 text-center">#</th>
                  <th className="py-2.5 px-3">
                    {isEs ? "CONCEPTO Y ALCANCE DEL SERVICIO" : "SERVICE DESCRIPTION & SCOPE"}
                  </th>
                  <th className="py-2.5 px-3 w-20 text-center">{isEs ? "CANT." : "QTY"}</th>
                  <th className="py-2.5 px-3 w-28 text-right">{isEs ? "PRECIO UNIT." : "UNIT PRICE"}</th>
                  <th className="py-2.5 px-3 w-28 text-right">SUBTOTAL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item, idx) => {
                  const num = String(idx + 1).padStart(2, "0");
                  const rowSubtotalCents =
                    Math.round((Number(item.unitPriceDollars) || 0) * 100) *
                    (Number(item.qty) || 1);
                  return (
                    <tr key={idx} className="align-top">
                      <td className="py-4 px-3 text-center">
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-blue-50 text-[#2563EB] font-extrabold text-[11px]">
                          {num}
                        </span>
                      </td>
                      <td className="py-4 px-3">
                        <div className="text-sm font-extrabold text-[#0B162C]">
                          {item.title}
                        </div>
                        {item.description && (
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            {item.description}
                          </p>
                        )}
                        {item.highlightNote && (
                          <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-amber-800 text-[10px] font-bold">
                            <Pin className="w-3 h-3 text-amber-600" />
                            <span>{item.highlightNote}</span>
                          </div>
                        )}
                        {item.tags && item.tags.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {item.tags.map((tag, ti) => (
                              <span
                                key={ti}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-50 border border-slate-200 text-slate-700 text-[10px] font-semibold"
                              >
                                <Check className="w-2.5 h-2.5 text-[#2563EB]" />
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-3 text-center">
                        <div className="text-sm font-bold text-[#0B162C]">{item.qty}</div>
                        {item.unitLabel && (
                          <div className="text-[10px] text-slate-500">{item.unitLabel}</div>
                        )}
                      </td>
                      <td className="py-4 px-3 text-right">
                        <div className="text-sm font-semibold text-slate-800">
                          {formatUSD(Math.round((Number(item.unitPriceDollars) || 0) * 100))}
                        </div>
                        {item.unitLabel && (
                          <div className="text-[10px] text-slate-500">
                            {item.unitLabel.toLowerCase()}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-3 text-right text-sm font-extrabold text-[#0B162C]">
                        {formatUSD(rowSubtotalCents)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* 5. NOTES + TOTAL SUMMARY */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-5">
            {/* Left: Notes & Commercial Terms */}
            <div className="md:col-span-7 rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2.5">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-800">
                {isEs ? "CONDICIONES COMERCIALES Y GARANTÍA EXO ADVANCE" : "IMPORTANT NOTES & COMMERCIAL TERMS"}
              </div>

              {doc.notes_highlight_body && (
                <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-[11px] text-amber-900 leading-relaxed">
                  {doc.notes_highlight_title && (
                    <strong className="inline-flex items-center gap-1 mr-1 text-amber-950">
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                      {doc.notes_highlight_title}:
                    </strong>
                  )}
                  <span>{doc.notes_highlight_body}</span>
                </div>
              )}

              <ul className="space-y-1.5">
                {terms.map((term, i) => (
                  <li key={i} className="flex items-start gap-2 text-[11px] text-slate-600 leading-snug">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{term}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: Totals Card */}
            <div className="md:col-span-5 rounded-xl border border-slate-200 bg-white p-4 flex flex-col justify-between">
              <div className="space-y-2 text-xs">
                {items.map((item, idx) => {
                  const rowCents =
                    Math.round((Number(item.unitPriceDollars) || 0) * 100) *
                    (Number(item.qty) || 1);
                  return (
                    <div key={idx} className="flex items-center justify-between gap-2 text-slate-700">
                      <span className="truncate">
                        {String(idx + 1).padStart(2, "0")}. {item.title}
                        {item.qty > 1 ? ` (×${item.qty})` : ""}
                      </span>
                      <span className="font-bold text-[#0B162C] shrink-0">
                        {formatUSD(rowCents)} {doc.currency}
                      </span>
                    </div>
                  );
                })}
                <div className="flex items-center justify-between gap-2 text-slate-600 pt-1">
                  <span>{isEs ? "Impuestos / Cargos Adicionales" : "Taxes / Additional Fees"}</span>
                  <span className="font-semibold text-[#0B162C]">
                    {formatUSD(doc.tax_cents || 0)} {doc.currency}
                  </span>
                </div>
              </div>

              <div className="mt-5 pt-3.5 border-t-2 border-slate-900">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-900">
                    {isQuote
                      ? isEs
                        ? "TOTAL INVERSIÓN"
                        : "TOTAL INVESTMENT"
                      : hasPartialPayments
                      ? isEs
                        ? "TOTAL FACTURA"
                        : "INVOICE TOTAL"
                      : isEs
                      ? "TOTAL A PAGAR"
                      : "TOTAL DUE"}
                  </span>
                  <div className="text-right">
                    <span
                      className={`${
                        hasPartialPayments
                          ? "text-lg font-extrabold text-[#0B162C]"
                          : "text-2xl sm:text-3xl font-black text-[#2563EB]"
                      } tracking-tight`}
                    >
                      {formatUSD(totalCents)}
                    </span>
                    <span className="text-[10px] font-bold text-slate-500 ml-1">
                      {doc.currency}
                    </span>
                  </div>
                </div>

                {hasPartialPayments && (
                  <div className="mt-3 pt-2.5 border-t border-slate-200 space-y-1.5 text-xs">
                    {payments.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-2 text-emerald-700"
                      >
                        <span className="truncate text-[11px]">
                          {isEs ? "Abono" : "Payment"} ({p.method} · {p.date}
                          {p.note ? ` — ${p.note}` : ""})
                        </span>
                        <span className="font-bold shrink-0">
                          -{formatUSD(p.amountCents)}
                        </span>
                      </div>
                    ))}
                    <div className="flex items-center justify-between gap-2 text-emerald-700 font-bold pt-1 border-t border-dashed border-slate-200">
                      <span>{isEs ? "Total Abonado" : "Total Paid"}</span>
                      <span>
                        -{formatUSD(amountPaidCents)} {doc.currency}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-2 pt-2 border-t-2 border-slate-900">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-900">
                        {balanceDueCents === 0
                          ? isEs
                            ? "SALDO PAGADO"
                            : "PAID IN FULL"
                          : isEs
                          ? "SALDO PENDIENTE"
                          : "BALANCE DUE"}
                      </span>
                      <div className="text-right">
                        <span
                          className={`text-2xl sm:text-3xl font-black tracking-tight ${
                            balanceDueCents === 0 ? "text-emerald-600" : "text-[#2563EB]"
                          }`}
                        >
                          {formatUSD(balanceDueCents)}
                        </span>
                        <span className="text-[10px] font-bold text-slate-500 ml-1">
                          {doc.currency}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {doc.recurring_note && (
                  <p className="text-[10px] font-bold italic text-red-600 text-right mt-2">
                    {doc.recurring_note}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 6. SIGNATURES */}
          <div className="grid grid-cols-2 gap-8 mt-8 pt-4">
            <div>
              <div className="text-sm font-bold text-[#0B162C] pb-1.5 border-b border-slate-300">
                {doc.rep_name} — Exo Advance
              </div>
              <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-wider text-slate-500 mt-1.5">
                <span>{isEs ? "EMITIDO POR EXO ADVANCE" : "ISSUED BY EXO ADVANCE"}</span>
                <span>{isEs ? "AUTORIZADO" : "AUTHORIZED"}</span>
              </div>
            </div>
            <div>
              <div className="text-sm font-bold text-transparent select-none pb-1.5 border-b border-slate-300">
                _
              </div>
              <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-wider text-slate-500 mt-1.5">
                <span>
                  {isEs ? "ACEPTACIÓN DEL CLIENTE" : "CLIENT ACCEPTANCE"} ({doc.client_name.toUpperCase()})
                </span>
                <span>{isEs ? "FIRMA Y FECHA" : "SIGNATURE & DATE"}</span>
              </div>
            </div>
          </div>

          {/* 7. DARK NAVY FOOTER */}
          <div className="mt-6 rounded-xl bg-[#0F172A] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-extrabold text-amber-400">
                {isEs
                  ? "Exo Advance — Tecnología Digital y Soluciones para Negocios"
                  : "Exo Advance — Digital Technology & Restaurant Solutions"}
              </div>
              <div className="text-[10px] text-slate-300 mt-0.5">
                {isEs
                  ? "¿Listo para comenzar? Llámanos o escríbenos por WhatsApp para iniciar tu proyecto hoy."
                  : "Ready to get started? Call or message us directly on WhatsApp to launch your project today."}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs font-extrabold text-white inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                {doc.rep_phone}
              </div>
              <div className="text-[10px] text-amber-300 font-semibold">
                {doc.rep_email}
              </div>
              <div className="text-[9px] text-slate-400 uppercase tracking-wider mt-0.5">
                {isEs ? "CONTACTO DIRECTO:" : "DIRECT CONTACT:"} {doc.rep_name.toUpperCase()} • {doc.rep_location.toUpperCase()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
