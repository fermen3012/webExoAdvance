"use server";

import { createAdminServiceClient } from "@/lib/supabase/server";
import { isServerAdminAuthenticated } from "@/app/actions/auth";
import { Database, Json } from "@/lib/supabase/types";

export type BrainDocumentRow = Database["public"]["Tables"]["brain_documents"]["Row"];

export interface DocumentLineItem {
  title: string;
  description: string;
  tags: string[];
  highlightNote?: string;
  qty: number;
  unitLabel?: string;
  unitPriceDollars: number;
}

export interface DocumentPayment {
  id: string;
  amountCents: number;
  date: string;
  method: string;
  note?: string;
}

export interface DocumentPaymentInput {
  amountDollars: number;
  date?: string;
  method?: string;
  note?: string;
}

export interface CreateDocumentInput {
  docType: "quote" | "invoice";
  docNumber: string;
  status?: "draft" | "sent" | "accepted" | "paid" | "overdue" | "cancelled";
  issueDate: string;
  dueDate?: string | null;
  validityDays?: number;
  clientName: string;
  clientEmail?: string | null;
  clientPhone?: string | null;
  projectTitle?: string | null;
  deliveryModel?: string | null;
  bannerTitle?: string | null;
  bannerSubtitle?: string | null;
  bannerBadge?: string | null;
  items: DocumentLineItem[];
  taxDollars?: number;
  recurringNote?: string | null;
  notesHighlightTitle?: string | null;
  notesHighlightBody?: string | null;
  commercialTerms?: string[];
  initialPayments?: DocumentPaymentInput[];
}

function normalizePayments(payments?: DocumentPaymentInput[]): DocumentPayment[] {
  if (!Array.isArray(payments)) return [];
  const today = new Date().toISOString().slice(0, 10);
  return payments
    .map((p, idx) => ({
      id: `pay_${Date.now()}_${idx}_${Math.floor(Math.random() * 1000)}`,
      amountCents: Math.max(0, Math.round((Number(p.amountDollars) || 0) * 100)),
      date: (p.date || today).trim() || today,
      method: (p.method || "Zelle").trim() || "Zelle",
      note: (p.note || "").trim() || undefined,
    }))
    .filter((p) => p.amountCents > 0);
}

function normalizeItems(items: DocumentLineItem[]): DocumentLineItem[] {
  return items
    .map((item) => ({
      title: (item.title || "").trim(),
      description: (item.description || "").trim(),
      tags: Array.isArray(item.tags)
        ? item.tags.map((t) => t.trim()).filter(Boolean)
        : [],
      highlightNote: (item.highlightNote || "").trim(),
      qty: Math.max(1, Number(item.qty) || 1),
      unitLabel: (item.unitLabel || "").trim(),
      unitPriceDollars: Math.max(0, Number(item.unitPriceDollars) || 0),
    }))
    .filter((item) => item.title.length > 0);
}

export async function fetchDocuments(): Promise<{
  success: boolean;
  documents: BrainDocumentRow[];
  error?: string;
}> {
  const isAuthed = await isServerAdminAuthenticated();
  if (!isAuthed) {
    return { success: false, documents: [], error: "Unauthorized admin session." };
  }

  try {
    const supabase = createAdminServiceClient();
    const { data, error } = await supabase
      .from("brain_documents")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return { success: false, documents: [], error: error.message };
    }

    return { success: true, documents: (data || []) as BrainDocumentRow[] };
  } catch (err: unknown) {
    return {
      success: false,
      documents: [],
      error: err instanceof Error ? err.message : "Failed to load documents.",
    };
  }
}

export async function createDocument(
  input: CreateDocumentInput
): Promise<{ success: boolean; document?: BrainDocumentRow; error?: string }> {
  const isAuthed = await isServerAdminAuthenticated();
  if (!isAuthed) {
    return { success: false, error: "Unauthorized admin session." };
  }

  const clientName = (input.clientName || "").trim();
  const docNumber = (input.docNumber || "").trim();
  const cleanItems = normalizeItems(input.items || []);

  if (!clientName) {
    return { success: false, error: "El nombre del cliente es obligatorio." };
  }
  if (!docNumber) {
    return { success: false, error: "El número de documento es obligatorio." };
  }
  if (cleanItems.length === 0) {
    return { success: false, error: "Agrega al menos un servicio con título." };
  }

  // Server-authoritative integer-cent math
  const subtotalCents = cleanItems.reduce(
    (sum, item) => sum + Math.round(item.unitPriceDollars * 100) * item.qty,
    0
  );
  const taxCents = Math.max(0, Math.round((Number(input.taxDollars) || 0) * 100));
  const totalCents = subtotalCents + taxCents;
  const cleanPayments = input.docType === "invoice" ? normalizePayments(input.initialPayments) : [];
  const amountPaidCents = cleanPayments.reduce((sum, p) => sum + p.amountCents, 0);
  const resolvedStatus =
    input.docType === "invoice" && totalCents > 0 && amountPaidCents >= totalCents
      ? "paid"
      : input.status || "draft";

  try {
    const supabase = createAdminServiceClient();
    const { data, error } = await supabase
      .from("brain_documents")
      .insert({
        doc_type: input.docType,
        doc_number: docNumber,
        status: resolvedStatus,
        issue_date: input.issueDate || new Date().toISOString().slice(0, 10),
        due_date: input.dueDate || null,
        validity_days: Math.max(1, Number(input.validityDays) || 15),
        client_name: clientName,
        client_email: input.clientEmail?.trim() || null,
        client_phone: input.clientPhone?.trim() || null,
        project_title: input.projectTitle?.trim() || null,
        delivery_model: input.deliveryModel?.trim() || "Turnkey Implementation",
        currency: "USD",
        banner_title:
          input.bannerTitle?.trim() ||
          `${input.projectTitle?.trim() || "Services"} Proposal`,
        banner_subtitle:
          input.bannerSubtitle?.trim() ||
          `Tailored solution prepared for ${clientName}.`,
        banner_badge: input.bannerBadge?.trim() || "Turnkey Ready to Operate",
        items: cleanItems as unknown as NonNullable<Json>,
        subtotal_cents: subtotalCents,
        tax_cents: taxCents,
        total_cents: totalCents,
        payments: cleanPayments as unknown as NonNullable<Json>,
        amount_paid_cents: amountPaidCents,
        recurring_note: input.recurringNote?.trim() || null,
        notes_highlight_title: input.notesHighlightTitle?.trim() || null,
        notes_highlight_body: input.notesHighlightBody?.trim() || null,
        commercial_terms: (input.commercialTerms || [])
          .map((t) => t.trim())
          .filter(Boolean) as unknown as NonNullable<Json>,
      })
      .select()
      .single();

    if (error) {
      if (error.code === "23505") {
        return {
          success: false,
          error: `El número "${docNumber}" ya existe. Usa otro consecutivo.`,
        };
      }
      return { success: false, error: error.message };
    }

    return { success: true, document: data as BrainDocumentRow };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to save document.",
    };
  }
}

export async function updateDocumentStatus(
  id: string,
  status: "draft" | "sent" | "accepted" | "paid" | "overdue" | "cancelled"
): Promise<{ success: boolean; error?: string }> {
  const isAuthed = await isServerAdminAuthenticated();
  if (!isAuthed) return { success: false, error: "Unauthorized." };

  try {
    const supabase = createAdminServiceClient();
    const { error } = await supabase
      .from("brain_documents")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update status.",
    };
  }
}

export async function convertQuoteToInvoice(
  quoteId: string,
  initialPayments?: DocumentPaymentInput[]
): Promise<{ success: boolean; document?: BrainDocumentRow; error?: string }> {
  const isAuthed = await isServerAdminAuthenticated();
  if (!isAuthed) return { success: false, error: "Unauthorized." };

  try {
    const supabase = createAdminServiceClient();
    const { data: quote, error: fetchErr } = await supabase
      .from("brain_documents")
      .select("*")
      .eq("id", quoteId)
      .single();

    if (fetchErr || !quote) {
      return { success: false, error: "No se encontró la cotización." };
    }

    const year = new Date().getFullYear();
    const rand = String(Math.floor(100 + Math.random() * 900));
    const invoiceNumber = `INV #EXO-${year}-${rand}`;
    const today = new Date().toISOString().slice(0, 10);

    const cleanPayments = normalizePayments(initialPayments);
    const amountPaidCents = cleanPayments.reduce((sum, p) => sum + p.amountCents, 0);
    const invoiceStatus =
      quote.total_cents > 0 && amountPaidCents >= quote.total_cents ? "paid" : "sent";

    const { data: invoice, error: insertErr } = await supabase
      .from("brain_documents")
      .insert({
        doc_type: "invoice",
        doc_number: invoiceNumber,
        status: invoiceStatus,
        issue_date: today,
        due_date: today,
        validity_days: quote.validity_days,
        client_name: quote.client_name,
        client_email: quote.client_email,
        client_phone: quote.client_phone,
        client_id: quote.client_id,
        lead_id: quote.lead_id,
        project_title: quote.project_title,
        delivery_model: quote.delivery_model,
        currency: quote.currency,
        banner_title: quote.banner_title,
        banner_subtitle: quote.banner_subtitle,
        banner_badge: invoiceStatus === "paid" ? "Paid in Full" : "Official Invoice",
        items: quote.items,
        subtotal_cents: quote.subtotal_cents,
        tax_cents: quote.tax_cents,
        total_cents: quote.total_cents,
        payments: cleanPayments as unknown as NonNullable<Json>,
        amount_paid_cents: amountPaidCents,
        recurring_note: quote.recurring_note,
        notes_highlight_title: quote.notes_highlight_title,
        notes_highlight_body: quote.notes_highlight_body,
        commercial_terms: quote.commercial_terms,
        rep_name: quote.rep_name,
        rep_phone: quote.rep_phone,
        rep_email: quote.rep_email,
        rep_location: quote.rep_location,
      })
      .select()
      .single();

    if (insertErr) {
      return { success: false, error: insertErr.message };
    }

    await supabase
      .from("brain_documents")
      .update({ status: "accepted", updated_at: new Date().toISOString() })
      .eq("id", quoteId);

    return { success: true, document: invoice as BrainDocumentRow };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to convert quote to invoice.",
    };
  }
}

export async function addDocumentPayment(
  documentId: string,
  payment: DocumentPaymentInput
): Promise<{ success: boolean; document?: BrainDocumentRow; error?: string }> {
  const isAuthed = await isServerAdminAuthenticated();
  if (!isAuthed) return { success: false, error: "Unauthorized." };

  const normalized = normalizePayments([payment]);
  if (normalized.length === 0) {
    return { success: false, error: "Ingresa un monto mayor a $0.00." };
  }

  try {
    const supabase = createAdminServiceClient();
    const { data: existing, error: fetchErr } = await supabase
      .from("brain_documents")
      .select("*")
      .eq("id", documentId)
      .single();

    if (fetchErr || !existing) {
      return { success: false, error: "Documento no encontrado." };
    }

    const currentPayments: DocumentPayment[] = Array.isArray(existing.payments)
      ? (existing.payments as unknown as DocumentPayment[])
      : [];
    const nextPayments = [...currentPayments, normalized[0]];
    const nextPaidCents = nextPayments.reduce((sum, p) => sum + (Number(p.amountCents) || 0), 0);
    const nextStatus =
      existing.total_cents > 0 && nextPaidCents >= existing.total_cents
        ? "paid"
        : existing.status === "paid"
        ? "sent"
        : existing.status;

    const { data: updated, error: updateErr } = await supabase
      .from("brain_documents")
      .update({
        payments: nextPayments as unknown as NonNullable<Json>,
        amount_paid_cents: nextPaidCents,
        status: nextStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", documentId)
      .select()
      .single();

    if (updateErr) return { success: false, error: updateErr.message };
    return { success: true, document: updated as BrainDocumentRow };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to add partial payment.",
    };
  }
}

export async function removeDocumentPayment(
  documentId: string,
  paymentId: string
): Promise<{ success: boolean; document?: BrainDocumentRow; error?: string }> {
  const isAuthed = await isServerAdminAuthenticated();
  if (!isAuthed) return { success: false, error: "Unauthorized." };

  try {
    const supabase = createAdminServiceClient();
    const { data: existing, error: fetchErr } = await supabase
      .from("brain_documents")
      .select("*")
      .eq("id", documentId)
      .single();

    if (fetchErr || !existing) {
      return { success: false, error: "Documento no encontrado." };
    }

    const currentPayments: DocumentPayment[] = Array.isArray(existing.payments)
      ? (existing.payments as unknown as DocumentPayment[])
      : [];
    const nextPayments = currentPayments.filter((p) => p.id !== paymentId);
    const nextPaidCents = nextPayments.reduce((sum, p) => sum + (Number(p.amountCents) || 0), 0);
    const nextStatus =
      existing.total_cents > 0 && nextPaidCents >= existing.total_cents
        ? "paid"
        : existing.status === "paid"
        ? "sent"
        : existing.status;

    const { data: updated, error: updateErr } = await supabase
      .from("brain_documents")
      .update({
        payments: nextPayments as unknown as NonNullable<Json>,
        amount_paid_cents: nextPaidCents,
        status: nextStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", documentId)
      .select()
      .single();

    if (updateErr) return { success: false, error: updateErr.message };
    return { success: true, document: updated as BrainDocumentRow };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to remove payment.",
    };
  }
}

export async function deleteDocument(
  id: string
): Promise<{ success: boolean; error?: string }> {
  const isAuthed = await isServerAdminAuthenticated();
  if (!isAuthed) return { success: false, error: "Unauthorized." };

  try {
    const supabase = createAdminServiceClient();
    const { error } = await supabase.from("brain_documents").delete().eq("id", id);
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to delete document.",
    };
  }
}
