"use client";

import React from "react";
import { BrainDocumentRow, DocumentLineItem } from "@/app/actions/documents";
import { ArrowLeft, Printer, Check, Zap, Pin, Star } from "lucide-react";

interface DocumentPdfPreviewProps {
  doc: BrainDocumentRow;
  onBack: () => void;
}

function formatUSD(cents: number): string {
  return `$${(cents / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatLongDate(dateStr?: string | null): string {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function DocumentPdfPreview({ doc, onBack }: DocumentPdfPreviewProps) {
  const isQuote = doc.doc_type === "quote";
  const items: DocumentLineItem[] = Array.isArray(doc.items)
    ? (doc.items as unknown as DocumentLineItem[])
    : [];
  const terms: string[] = Array.isArray(doc.commercial_terms)
    ? (doc.commercial_terms as unknown as string[])
    : [];

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Top Action Bar (hidden when printing PDF) */}
      <div className="print:hidden flex flex-wrap items-center justify-between gap-3 bg-[#070B14] border border-white/10 rounded-2xl p-4">
        <button
          type="button"
          onClick={onBack}
          className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 inline-flex items-center gap-2 text-xs font-mono font-bold text-slate-200 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#00E5FF]" />
          <span>Volver a Cotizaciones y Facturas</span>
        </button>

        <div className="flex items-center gap-2.5">
          <span className="text-xs font-mono text-slate-400 hidden sm:inline">
            En el diálogo de impresión elige &quot;Guardar como PDF&quot; (Carta / Letter)
          </span>
          <button
            type="button"
            onClick={handlePrintPdf}
            className="px-5 py-2.5 rounded-xl bg-[#00E5FF] hover:bg-[#00E5FF]/90 text-[#050811] text-xs font-mono font-black uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(0,229,255,0.3)]"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir / Descargar PDF</span>
          </button>
        </div>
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
                  DIGITAL SOLUTIONS • WEB, CLOUD &amp; RESTAURANT TECH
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
                {isQuote ? "OFFICIAL QUOTE" : "OFFICIAL INVOICE"}
              </span>
              <div className="text-2xl font-black text-[#0B162C] tracking-tight mt-2">
                {doc.doc_number}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                Issue Date: {formatLongDate(doc.issue_date)}
              </div>
            </div>
          </div>

          {/* 2. ISSUED BY / PREPARED FOR */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-[#2563EB] mb-1">
                ISSUED BY
              </div>
              <div className="text-base font-extrabold text-[#0B162C]">
                Exo Advance LLC
              </div>
              <div className="text-xs text-slate-600 mt-1.5 space-y-0.5 leading-relaxed">
                <p>
                  <strong className="text-slate-800">Representative:</strong> {doc.rep_name}
                </p>
                <p>
                  <strong className="text-slate-800">Phone / WhatsApp:</strong> {doc.rep_phone}
                </p>
                <p>
                  <strong className="text-slate-800">Email:</strong> {doc.rep_email}
                </p>
                <p>
                  <strong className="text-slate-800">Location:</strong> {doc.rep_location}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-[#2563EB] mb-1">
                {isQuote ? "PREPARED FOR" : "BILLED TO"}
              </div>
              <div className="text-base font-extrabold text-[#0B162C]">
                {doc.client_name}
              </div>
              <div className="text-xs text-slate-600 mt-1.5 space-y-0.5 leading-relaxed">
                {doc.project_title && (
                  <p>
                    <strong className="text-slate-800">Project:</strong> {doc.project_title}
                  </p>
                )}
                {doc.client_email && (
                  <p>
                    <strong className="text-slate-800">Email:</strong> {doc.client_email}
                  </p>
                )}
                {doc.client_phone && (
                  <p>
                    <strong className="text-slate-800">Phone:</strong> {doc.client_phone}
                  </p>
                )}
                <p>
                  <strong className="text-slate-800">Delivery Model:</strong>{" "}
                  {doc.delivery_model || "Turnkey Implementation"}
                </p>
                <p>
                  <strong className="text-slate-800">
                    {isQuote ? "Quote Validity:" : "Due Date:"}
                  </strong>{" "}
                  {isQuote
                    ? `${doc.validity_days} calendar days`
                    : formatLongDate(doc.due_date || doc.issue_date)}
                </p>
                <p>
                  <strong className="text-slate-800">Currency:</strong> United States Dollars ({doc.currency})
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
                  <th className="py-2.5 px-3">SERVICE DESCRIPTION &amp; SCOPE</th>
                  <th className="py-2.5 px-3 w-20 text-center">QTY</th>
                  <th className="py-2.5 px-3 w-28 text-right">UNIT PRICE</th>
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
                IMPORTANT NOTES &amp; COMMERCIAL TERMS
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
                  <span>Taxes / Additional Fees</span>
                  <span className="font-semibold text-[#0B162C]">
                    {formatUSD(doc.tax_cents || 0)} {doc.currency}
                  </span>
                </div>
              </div>

              <div className="mt-5 pt-3.5 border-t-2 border-slate-900">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-900">
                    {isQuote ? "TOTAL INVESTMENT" : "TOTAL DUE"}
                  </span>
                  <div className="text-right">
                    <span className="text-2xl sm:text-3xl font-black text-[#2563EB] tracking-tight">
                      {formatUSD(doc.total_cents || 0)}
                    </span>
                    <span className="text-[10px] font-bold text-slate-500 ml-1">
                      {doc.currency}
                    </span>
                  </div>
                </div>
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
                <span>ISSUED BY EXO ADVANCE</span>
                <span>AUTHORIZED</span>
              </div>
            </div>
            <div>
              <div className="text-sm font-bold text-transparent select-none pb-1.5 border-b border-slate-300">
                _
              </div>
              <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-wider text-slate-500 mt-1.5">
                <span>CLIENT ACCEPTANCE ({doc.client_name.toUpperCase()})</span>
                <span>SIGNATURE &amp; DATE</span>
              </div>
            </div>
          </div>

          {/* 7. DARK NAVY FOOTER */}
          <div className="mt-6 rounded-xl bg-[#0F172A] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-extrabold text-amber-400">
                Exo Advance — Digital Technology &amp; Restaurant Solutions
              </div>
              <div className="text-[10px] text-slate-300 mt-0.5">
                Ready to get started? Call or message us directly on WhatsApp to launch your project today.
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
                DIRECT CONTACT: {doc.rep_name.toUpperCase()} • {doc.rep_location.toUpperCase()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
