import { jsPDF } from "jspdf";
import type {
  BrainDocumentRow,
  DocumentLineItem,
  DocumentPayment,
} from "@/app/actions/documents";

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

async function loadImageAsDataUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        resolve(typeof reader.result === "string" ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function sanitizeFilename(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export async function downloadDocumentPdf(
  doc: BrainDocumentRow,
  lang: "en" | "es"
): Promise<void> {
  const isEs = lang === "es";
  const isQuote = doc.doc_type === "quote";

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

  // US Letter portrait in millimeters (215.9 x 279.4 mm)
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "letter",
    compress: true,
  });

  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const marginX = 13;
  const contentW = pageW - marginX * 2;
  let y = 12;

  // Color palette (ink-saving: white canvas, crisp borders, dark text, royal blue accent)
  const C_INK: [number, number, number] = [11, 22, 44];
  const C_MUTED: [number, number, number] = [90, 102, 122];
  const C_BLUE: [number, number, number] = [37, 99, 235];
  const C_GREEN: [number, number, number] = [5, 150, 105];
  const C_RED: [number, number, number] = [220, 38, 38];
  const C_BORDER: [number, number, number] = [203, 213, 225];
  const C_DARK_LINE: [number, number, number] = [15, 23, 42];

  // =========================================================================
  // 1. HEADER
  // =========================================================================
  const logoData = await loadImageAsDataUrl("/exo-logo-transparent.png");
  let brandTextX = marginX;
  if (logoData) {
    try {
      pdf.addImage(logoData, "PNG", marginX, y, 13, 13);
      brandTextX = marginX + 16;
      pdf.setDrawColor(...C_BORDER);
      pdf.setLineWidth(0.4);
      pdf.line(marginX + 14.2, y + 1, marginX + 14.2, y + 12.5);
    } catch {
      brandTextX = marginX;
    }
  }

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(17);
  pdf.setTextColor(...C_INK);
  pdf.text("EXO ", brandTextX, y + 6.5);
  const exoW = pdf.getTextWidth("EXO ");
  pdf.setTextColor(...C_BLUE);
  pdf.text("ADVANCE", brandTextX + exoW, y + 6.5);

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(6.8);
  pdf.setTextColor(...C_MUTED);
  pdf.text(
    isEs
      ? "SOLUCIONES DIGITALES • WEB, CLOUD Y TECNOLOGÍA"
      : "DIGITAL SOLUTIONS • WEB, CLOUD & RESTAURANT TECH",
    brandTextX,
    y + 11.2
  );

  // Right side: outline badge + doc number + issue date
  const badgeText = isQuote
    ? isEs
      ? "PRESUPUESTO OFICIAL"
      : "OFFICIAL QUOTE"
    : isEs
    ? "FACTURA OFICIAL"
    : "OFFICIAL INVOICE";
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(7.2);
  const badgeW = pdf.getTextWidth(badgeText) + 7;
  const badgeX = pageW - marginX - badgeW;
  pdf.setDrawColor(...(isQuote ? C_BLUE : C_GREEN));
  pdf.setLineWidth(0.35);
  pdf.roundedRect(badgeX, y - 0.5, badgeW, 5.2, 2.5, 2.5, "S");
  pdf.setTextColor(...(isQuote ? C_BLUE : C_GREEN));
  pdf.text(badgeText, badgeX + 3.5, y + 3.1);

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(15);
  pdf.setTextColor(...C_INK);
  pdf.text(doc.doc_number, pageW - marginX, y + 10.2, { align: "right" });

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(7.8);
  pdf.setTextColor(...C_MUTED);
  pdf.text(
    `${isEs ? "Fecha de Emisión:" : "Issue Date:"} ${formatLongDate(doc.issue_date, isEs)}`,
    pageW - marginX,
    y + 14.5,
    { align: "right" }
  );

  y += 18;
  pdf.setDrawColor(...C_DARK_LINE);
  pdf.setLineWidth(0.5);
  pdf.line(marginX, y, pageW - marginX, y);
  y += 4.5;

  // =========================================================================
  // 2. ISSUED BY / PREPARED FOR (2 side-by-side white outlined cards)
  // =========================================================================
  const colGap = 5;
  const halfW = (contentW - colGap) / 2;

  const leftLines: Array<[string, string]> = [
    [isEs ? "Representante:" : "Representative:", doc.rep_name || "Fernando Mendoza"],
    [isEs ? "Teléfono / WhatsApp:" : "Phone / WhatsApp:", doc.rep_phone || "(727) 307-2089"],
    ["Email:", doc.rep_email || "ofer.mendoza2021@gmail.com"],
    [isEs ? "Ubicación:" : "Location:", doc.rep_location || "Florida, USA"],
  ];

  const rightLines: Array<[string, string]> = [];
  if (doc.project_title) {
    rightLines.push([isEs ? "Proyecto:" : "Project:", doc.project_title]);
  }
  if (doc.client_email) {
    rightLines.push(["Email:", doc.client_email]);
  }
  if (doc.client_phone) {
    rightLines.push([isEs ? "Teléfono:" : "Phone:", doc.client_phone]);
  }
  rightLines.push([
    isEs ? "Modalidad:" : "Delivery Model:",
    doc.delivery_model || (isEs ? "Desarrollo Llave en Mano" : "Turnkey Implementation"),
  ]);
  rightLines.push([
    isQuote
      ? isEs
        ? "Vigencia:"
        : "Quote Validity:"
      : isEs
      ? "Fecha Límite:"
      : "Due Date:",
    isQuote
      ? isEs
        ? `${doc.validity_days} días naturales`
        : `${doc.validity_days} calendar days`
      : formatLongDate(doc.due_date || doc.issue_date, isEs),
  ]);
  rightLines.push([
    isEs ? "Moneda:" : "Currency:",
    isEs
      ? `Dólares Estadounidenses (${doc.currency})`
      : `United States Dollars (${doc.currency})`,
  ]);

  const cardRows = Math.max(leftLines.length, rightLines.length);
  const cardH = 12 + cardRows * 4.3 + 2.5;

  // Left card
  pdf.setDrawColor(...C_BORDER);
  pdf.setLineWidth(0.3);
  pdf.roundedRect(marginX, y, halfW, cardH, 2.5, 2.5, "S");
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(6.8);
  pdf.setTextColor(...C_BLUE);
  pdf.text(isEs ? "EMITIDO POR" : "ISSUED BY", marginX + 3.5, y + 4.8);
  pdf.setFontSize(10);
  pdf.setTextColor(...C_INK);
  pdf.text("Exo Advance LLC", marginX + 3.5, y + 9.5);

  let ly = y + 14;
  pdf.setFontSize(7.8);
  for (const [label, val] of leftLines) {
    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(...C_INK);
    pdf.text(label, marginX + 3.5, ly);
    const lw = pdf.getTextWidth(label + " ");
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(...C_MUTED);
    pdf.text(val, marginX + 3.5 + lw, ly, { maxWidth: halfW - 7 - lw });
    ly += 4.3;
  }

  // Right card
  const rightX = marginX + halfW + colGap;
  pdf.setDrawColor(...C_BORDER);
  pdf.roundedRect(rightX, y, halfW, cardH, 2.5, 2.5, "S");
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(6.8);
  pdf.setTextColor(...C_BLUE);
  pdf.text(
    isQuote ? (isEs ? "PREPARADO PARA" : "PREPARED FOR") : isEs ? "FACTURADO A" : "BILLED TO",
    rightX + 3.5,
    y + 4.8
  );
  pdf.setFontSize(10);
  pdf.setTextColor(...C_INK);
  pdf.text(doc.client_name, rightX + 3.5, y + 9.5, { maxWidth: halfW - 7 });

  let ry = y + 14;
  pdf.setFontSize(7.8);
  for (const [label, val] of rightLines) {
    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(...C_INK);
    pdf.text(label, rightX + 3.5, ry);
    const lw = pdf.getTextWidth(label + " ");
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(...C_MUTED);
    const trimmed = pdf.splitTextToSize(val, Math.max(25, halfW - 7 - lw))[0] || val;
    pdf.text(trimmed, rightX + 3.5 + lw, ry);
    ry += 4.3;
  }

  y += cardH + 4;

  // =========================================================================
  // 3. PROPOSAL BANNER (Clean white outlined box — zero dark solid ink)
  // =========================================================================
  const bannerTitle = doc.banner_title || `${doc.project_title || "Services"} Proposal`;
  const bannerSub = doc.banner_subtitle || "";
  const bannerSubLines = bannerSub ? pdf.splitTextToSize(bannerSub, contentW - 55) : [];
  const bannerH = Math.max(12.5, 8.5 + bannerSubLines.length * 3.8);

  pdf.setDrawColor(...C_BORDER);
  pdf.setLineWidth(0.35);
  pdf.roundedRect(marginX, y, contentW, bannerH, 2.5, 2.5, "S");

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(9.5);
  pdf.setTextColor(...C_INK);
  pdf.text(bannerTitle, marginX + 3.5, y + 5.2);

  if (bannerSubLines.length > 0) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7.8);
    pdf.setTextColor(...C_MUTED);
    pdf.text(bannerSubLines, marginX + 3.5, y + 9.4);
  }

  if (doc.banner_badge) {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(7);
    const bW = pdf.getTextWidth(doc.banner_badge) + 6;
    const bX = pageW - marginX - bW - 3;
    const bY = y + (bannerH - 5.2) / 2;
    pdf.setDrawColor(...C_BORDER);
    pdf.roundedRect(bX, bY, bW, 5.2, 2.5, 2.5, "S");
    pdf.setTextColor(...C_INK);
    pdf.text(doc.banner_badge, bX + 3, bY + 3.5);
  }

  y += bannerH + 4;

  // =========================================================================
  // 4. SERVICES TABLE
  // =========================================================================
  const colNumW = 10;
  const colQtyW = 18;
  const colUnitW = 26;
  const colSubW = 26;
  const colDescW = contentW - colNumW - colQtyW - colUnitW - colSubW;

  const colDescX = marginX + colNumW;
  const colQtyX = colDescX + colDescW;
  const colUnitX = colQtyX + colQtyW;
  const colSubX = colUnitX + colUnitW;

  const tableTopY = y;

  // Table header row (white background, crisp bottom border)
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(7);
  pdf.setTextColor(...C_MUTED);
  pdf.text("#", marginX + colNumW / 2, y + 4.8, { align: "center" });
  pdf.text(
    isEs ? "CONCEPTO Y ALCANCE DEL SERVICIO" : "SERVICE DESCRIPTION & SCOPE",
    colDescX + 2,
    y + 4.8
  );
  pdf.text(isEs ? "CANT." : "QTY", colQtyX + colQtyW / 2, y + 4.8, { align: "center" });
  pdf.text(isEs ? "PRECIO UNIT." : "UNIT PRICE", colUnitX + colUnitW - 2, y + 4.8, {
    align: "right",
  });
  pdf.text("SUBTOTAL", colSubX + colSubW - 2, y + 4.8, { align: "right" });

  y += 7;
  pdf.setDrawColor(...C_BORDER);
  pdf.setLineWidth(0.4);
  pdf.line(marginX, y, pageW - marginX, y);

  items.forEach((item, idx) => {
    const num = String(idx + 1).padStart(2, "0");
    const rowSubCents =
      Math.round((Number(item.unitPriceDollars) || 0) * 100) * (Number(item.qty) || 1);

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8.8);
    const titleLines = pdf.splitTextToSize(item.title, colDescW - 4);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7.5);
    const descLines = item.description
      ? pdf.splitTextToSize(item.description, colDescW - 4)
      : [];

    const tagsStr =
      item.tags && item.tags.length > 0 ? item.tags.map((t) => `[+] ${t}`).join("   ") : "";
    const tagLines = tagsStr ? pdf.splitTextToSize(tagsStr, colDescW - 4) : [];

    const highlightLines = item.highlightNote
      ? pdf.splitTextToSize(`• ${item.highlightNote}`, colDescW - 4)
      : [];

    const rowHeight =
      3.5 +
      titleLines.length * 3.8 +
      (descLines.length > 0 ? descLines.length * 3.3 + 1 : 0) +
      (highlightLines.length > 0 ? highlightLines.length * 3.3 + 1 : 0) +
      (tagLines.length > 0 ? tagLines.length * 3.3 + 1.2 : 0) +
      2.5;

    const rowY = y;

    // Row divider
    if (idx > 0) {
      pdf.setDrawColor(226, 232, 240);
      pdf.setLineWidth(0.25);
      pdf.line(marginX, rowY, pageW - marginX, rowY);
    }

    // # badge (outline)
    pdf.setDrawColor(...C_BLUE);
    pdf.setLineWidth(0.25);
    pdf.roundedRect(marginX + 2, rowY + 2.5, 6, 5.5, 1.2, 1.2, "S");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(7.2);
    pdf.setTextColor(...C_BLUE);
    pdf.text(num, marginX + 5, rowY + 6.1, { align: "center" });

    // Description column
    let cy = rowY + 5.5;
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8.8);
    pdf.setTextColor(...C_INK);
    pdf.text(titleLines, colDescX + 2, cy);
    cy += titleLines.length * 3.8;

    if (descLines.length > 0) {
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(7.5);
      pdf.setTextColor(...C_MUTED);
      pdf.text(descLines, colDescX + 2, cy + 0.5);
      cy += descLines.length * 3.3 + 1;
    }

    if (highlightLines.length > 0) {
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(7.2);
      pdf.setTextColor(180, 83, 9);
      pdf.text(highlightLines, colDescX + 2, cy + 0.5);
      cy += highlightLines.length * 3.3 + 1;
    }

    if (tagLines.length > 0) {
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(7);
      pdf.setTextColor(...C_BLUE);
      pdf.text(tagLines, colDescX + 2, cy + 0.8);
    }

    // Qty column
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8.5);
    pdf.setTextColor(...C_INK);
    pdf.text(String(item.qty), colQtyX + colQtyW / 2, rowY + 5.5, { align: "center" });
    if (item.unitLabel) {
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(6.8);
      pdf.setTextColor(...C_MUTED);
      pdf.text(item.unitLabel, colQtyX + colQtyW / 2, rowY + 9.2, { align: "center" });
    }

    // Unit Price column
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8.5);
    pdf.setTextColor(...C_INK);
    pdf.text(
      formatUSD(Math.round((Number(item.unitPriceDollars) || 0) * 100)),
      colUnitX + colUnitW - 2,
      rowY + 5.5,
      { align: "right" }
    );
    if (item.unitLabel) {
      pdf.setFontSize(6.8);
      pdf.setTextColor(...C_MUTED);
      pdf.text(item.unitLabel.toLowerCase(), colUnitX + colUnitW - 2, rowY + 9.2, {
        align: "right",
      });
    }

    // Subtotal column
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8.8);
    pdf.setTextColor(...C_INK);
    pdf.text(formatUSD(rowSubCents), colSubX + colSubW - 2, rowY + 5.5, { align: "right" });

    y += rowHeight;
  });

  // Outer table border
  pdf.setDrawColor(...C_BORDER);
  pdf.setLineWidth(0.3);
  pdf.roundedRect(marginX, tableTopY, contentW, y - tableTopY, 2.5, 2.5, "S");
  y += 4.5;

  // =========================================================================
  // 5. NOTES + TOTAL SUMMARY (2 columns side-by-side)
  // =========================================================================
  const notesW = Math.round(contentW * 0.56);
  const totalsW = contentW - notesW - colGap;
  const totalsX = marginX + notesW + colGap;

  // Measure left column height
  let leftMeasure = 8;
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(7.4);
  const highlightBodyLines = doc.notes_highlight_body
    ? pdf.splitTextToSize(
        `${doc.notes_highlight_title ? `${doc.notes_highlight_title}: ` : ""}${doc.notes_highlight_body}`,
        notesW - 8
      )
    : [];
  if (highlightBodyLines.length > 0) {
    leftMeasure += highlightBodyLines.length * 3.4 + 4;
  }
  const wrappedTerms = terms.map((t) => pdf.splitTextToSize(`• ${t}`, notesW - 7));
  wrappedTerms.forEach((lines) => {
    leftMeasure += lines.length * 3.4 + 1.2;
  });
  leftMeasure += 3;

  // Measure right column height
  let rightMeasure = 6 + items.length * 4.2 + 4.5 + 12;
  if (hasPartialPayments) {
    rightMeasure += payments.length * 4 + 16;
  }
  if (doc.recurring_note) {
    rightMeasure += 5;
  }
  rightMeasure += 3;

  const summaryH = Math.max(leftMeasure, rightMeasure, 34);

  // Left Box: Notes & Commercial Terms
  pdf.setDrawColor(...C_BORDER);
  pdf.setLineWidth(0.3);
  pdf.roundedRect(marginX, y, notesW, summaryH, 2.5, 2.5, "S");

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(7.2);
  pdf.setTextColor(...C_INK);
  pdf.text(
    isEs
      ? "CONDICIONES COMERCIALES Y GARANTÍA EXO ADVANCE"
      : "IMPORTANT NOTES & COMMERCIAL TERMS",
    marginX + 3.5,
    y + 5
  );

  let ny = y + 9;
  if (highlightBodyLines.length > 0) {
    const hBoxH = highlightBodyLines.length * 3.4 + 3;
    pdf.setDrawColor(245, 158, 11);
    pdf.setLineWidth(0.25);
    pdf.roundedRect(marginX + 3, ny - 2.5, notesW - 6, hBoxH, 1.5, 1.5, "S");
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7.3);
    pdf.setTextColor(...C_INK);
    pdf.text(highlightBodyLines, marginX + 4.5, ny + 0.8);
    ny += hBoxH + 2;
  }

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(7.3);
  pdf.setTextColor(...C_MUTED);
  for (const lines of wrappedTerms) {
    pdf.text(lines, marginX + 3.5, ny);
    ny += lines.length * 3.4 + 1.2;
  }

  // Right Box: Totals & Partial Payments
  pdf.setDrawColor(...C_BORDER);
  pdf.setLineWidth(0.3);
  pdf.roundedRect(totalsX, y, totalsW, summaryH, 2.5, 2.5, "S");

  let ty = y + 5.5;
  pdf.setFontSize(7.5);
  items.forEach((item, idx) => {
    const rowCents =
      Math.round((Number(item.unitPriceDollars) || 0) * 100) * (Number(item.qty) || 1);
    const labelText = `${String(idx + 1).padStart(2, "0")}. ${item.title}${
      item.qty > 1 ? ` (×${item.qty})` : ""
    }`;
    const shortLabel = pdf.splitTextToSize(labelText, totalsW - 28)[0] || labelText;
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(...C_MUTED);
    pdf.text(shortLabel, totalsX + 3.5, ty);
    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(...C_INK);
    pdf.text(`${formatUSD(rowCents)} ${doc.currency}`, totalsX + totalsW - 3.5, ty, {
      align: "right",
    });
    ty += 4.2;
  });

  pdf.setFont("helvetica", "normal");
  pdf.setTextColor(...C_MUTED);
  pdf.text(
    isEs ? "Impuestos / Cargos Adicionales" : "Taxes / Additional Fees",
    totalsX + 3.5,
    ty
  );
  pdf.setFont("helvetica", "bold");
  pdf.setTextColor(...C_INK);
  pdf.text(`${formatUSD(doc.tax_cents || 0)} ${doc.currency}`, totalsX + totalsW - 3.5, ty, {
    align: "right",
  });
  ty += 3.5;

  // Main total rule
  pdf.setDrawColor(...C_DARK_LINE);
  pdf.setLineWidth(0.5);
  pdf.line(totalsX + 3.5, ty, totalsX + totalsW - 3.5, ty);
  ty += 5.5;

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(7.8);
  pdf.setTextColor(...C_INK);
  pdf.text(
    isQuote
      ? isEs
        ? "TOTAL INVERSIÓN"
        : "TOTAL INVESTMENT"
      : hasPartialPayments
      ? isEs
        ? "TOTAL FACTURA"
        : "INVOICE TOTAL"
      : isEs
      ? "TOTAL A PAGAR"
      : "TOTAL DUE",
    totalsX + 3.5,
    ty
  );

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(hasPartialPayments ? 10.5 : 14);
  pdf.setTextColor(...(hasPartialPayments ? C_INK : C_BLUE));
  pdf.text(`${formatUSD(totalCents)} ${doc.currency}`, totalsX + totalsW - 3.5, ty, {
    align: "right",
  });
  ty += 4.5;

  if (hasPartialPayments) {
    pdf.setDrawColor(...C_BORDER);
    pdf.setLineWidth(0.25);
    pdf.line(totalsX + 3.5, ty - 1, totalsX + totalsW - 3.5, ty - 1);
    ty += 2.8;

    pdf.setFontSize(7.2);
    payments.forEach((p) => {
      const pLabel = `${isEs ? "Abono" : "Payment"} (${p.method} · ${p.date}${
        p.note ? ` — ${p.note}` : ""
      })`;
      const shortPLabel = pdf.splitTextToSize(pLabel, totalsW - 24)[0] || pLabel;
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(...C_GREEN);
      pdf.text(shortPLabel, totalsX + 3.5, ty);
      pdf.setFont("helvetica", "bold");
      pdf.text(`-${formatUSD(p.amountCents)}`, totalsX + totalsW - 3.5, ty, {
        align: "right",
      });
      ty += 3.8;
    });

    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(...C_GREEN);
    pdf.text(isEs ? "Total Abonado" : "Total Paid", totalsX + 3.5, ty);
    pdf.text(`-${formatUSD(amountPaidCents)} ${doc.currency}`, totalsX + totalsW - 3.5, ty, {
      align: "right",
    });
    ty += 3;

    pdf.setDrawColor(...C_DARK_LINE);
    pdf.setLineWidth(0.5);
    pdf.line(totalsX + 3.5, ty, totalsX + totalsW - 3.5, ty);
    ty += 5.5;

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(7.8);
    pdf.setTextColor(...C_INK);
    pdf.text(
      balanceDueCents === 0
        ? isEs
          ? "SALDO PAGADO"
          : "PAID IN FULL"
        : isEs
        ? "SALDO PENDIENTE"
        : "BALANCE DUE",
      totalsX + 3.5,
      ty
    );

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(13.5);
    pdf.setTextColor(...(balanceDueCents === 0 ? C_GREEN : C_BLUE));
    pdf.text(`${formatUSD(balanceDueCents)} ${doc.currency}`, totalsX + totalsW - 3.5, ty, {
      align: "right",
    });
    ty += 4;
  }

  if (doc.recurring_note) {
    pdf.setFont("helvetica", "italic");
    pdf.setFontSize(6.8);
    pdf.setTextColor(...C_RED);
    const recLines = pdf.splitTextToSize(doc.recurring_note, totalsW - 7);
    pdf.text(recLines, totalsX + totalsW - 3.5, ty + 1, { align: "right" });
  }

  y += summaryH + 6;

  // =========================================================================
  // 6. SIGNATURES + 7. CLEAN INK-SAVING FOOTER (strictly clamped to Page 1)
  // =========================================================================
  const footerY = pageH - 19;
  const sigY = Math.min(Math.max(y + 2, footerY - 14), footerY - 9);

  // Left signature
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(8.5);
  pdf.setTextColor(...C_INK);
  pdf.text(`${doc.rep_name || "Fernando Mendoza"} — Exo Advance`, marginX, sigY);
  pdf.setDrawColor(...C_BORDER);
  pdf.setLineWidth(0.35);
  pdf.line(marginX, sigY + 1.8, marginX + halfW - 6, sigY + 1.8);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(6.5);
  pdf.setTextColor(...C_MUTED);
  pdf.text(isEs ? "EMITIDO POR EXO ADVANCE" : "ISSUED BY EXO ADVANCE", marginX, sigY + 5);
  pdf.text(isEs ? "AUTORIZADO" : "AUTHORIZED", marginX + halfW - 6, sigY + 5, {
    align: "right",
  });

  // Right signature
  pdf.line(rightX + 6, sigY + 1.8, pageW - marginX, sigY + 1.8);
  pdf.text(
    `${isEs ? "ACEPTACIÓN DEL CLIENTE" : "CLIENT ACCEPTANCE"} (${doc.client_name.toUpperCase()})`,
    rightX + 6,
    sigY + 5
  );
  pdf.text(isEs ? "FIRMA Y FECHA" : "SIGNATURE & DATE", pageW - marginX, sigY + 5, {
    align: "right",
  });

  // Footer (white background, crisp top border)
  pdf.setDrawColor(...C_DARK_LINE);
  pdf.setLineWidth(0.5);
  pdf.line(marginX, footerY, pageW - marginX, footerY);

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(8);
  pdf.setTextColor(...C_INK);
  pdf.text(
    isEs
      ? "Exo Advance — Tecnología Digital y Soluciones para Negocios"
      : "Exo Advance — Digital Technology & Restaurant Solutions",
    marginX,
    footerY + 4.5
  );
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(7);
  pdf.setTextColor(...C_MUTED);
  pdf.text(
    isEs
      ? "¿Listo para comenzar? Llámanos o escríbenos por WhatsApp para iniciar tu proyecto hoy."
      : "Ready to get started? Call or message us directly on WhatsApp to launch your project today.",
    marginX,
    footerY + 8.3
  );

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(8);
  pdf.setTextColor(...C_INK);
  pdf.text(
    `${doc.rep_phone || "(727) 307-2089"}  •  ${doc.rep_email || "ofer.mendoza2021@gmail.com"}`,
    pageW - marginX,
    footerY + 4.5,
    { align: "right" }
  );
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(6.5);
  pdf.setTextColor(...C_MUTED);
  pdf.text(
    `${isEs ? "CONTACTO DIRECTO:" : "DIRECT CONTACT:"} ${(
      doc.rep_name || "Fernando Mendoza"
    ).toUpperCase()} • ${(doc.rep_location || "Florida, USA").toUpperCase()}`,
    pageW - marginX,
    footerY + 8.3,
    { align: "right" }
  );

  const fileName = `${sanitizeFilename(doc.doc_number)}-${sanitizeFilename(
    doc.client_name
  )}-${lang.toUpperCase()}.pdf`;
  pdf.save(fileName);
}
