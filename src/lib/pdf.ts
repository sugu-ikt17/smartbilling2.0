// src/lib/pdf.ts
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";

export type InvoicePdfInput = {
  number: string;
  status?: string;
  issueDate: Date;
  dueDate: Date;

  currency: string;
  subtotal: any;
  taxTotal: any;
  total: any;

  notes?: string | null;

  business: {
    name: string;
    gstVatNumber?: string | null;
    region?: string | null;
  };

  client: {
    name: string;
    email?: string | null;
    phone?: string | null;
    address?: string | null;
  };

  items: Array<{
    description: string;
    quantity: number;
    unitPrice: any;
    taxRate: any;   // percent
    lineTotal: any; // unit*qty + tax
  }>;
};

function n(v: any) {
  const num = typeof v === "string" ? Number(v) : Number(v);
  return Number.isFinite(num) ? num : 0;
}

function fmtMoney(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

function fmtDate(d: Date) {
  try {
    return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "2-digit" });
  } catch {
    return String(d);
  }
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number) {
  const words = (text ?? "").replace(/\s+/g, " ").trim().split(" ");
  const lines: string[] = [];
  let line = "";

  for (const w of words) {
    const candidate = line ? `${line} ${w}` : w;
    const width = font.widthOfTextAtSize(candidate, size);
    if (width <= maxWidth) {
      line = candidate;
    } else {
      if (line) lines.push(line);
      // if a single word is too long, hard-split it
      if (font.widthOfTextAtSize(w, size) > maxWidth) {
        let chunk = "";
        for (const ch of w) {
          const c2 = chunk + ch;
          if (font.widthOfTextAtSize(c2, size) <= maxWidth) chunk = c2;
          else {
            lines.push(chunk);
            chunk = ch;
          }
        }
        line = chunk;
      } else {
        line = w;
      }
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawHr(page: PDFPage, x: number, y: number, w: number) {
  page.drawLine({
    start: { x, y },
    end: { x: x + w, y },
    thickness: 1,
    color: rgb(0.88, 0.91, 0.94),
  });
}

function drawLabelValue(
  page: PDFPage,
  font: PDFFont,
  bold: PDFFont,
  x: number,
  y: number,
  label: string,
  value: string,
) {
  page.drawText(label, { x, y, size: 9, font, color: rgb(0.39, 0.45, 0.55) });
  page.drawText(value, { x, y: y - 14, size: 11, font: bold, color: rgb(0.06, 0.09, 0.16) });
}

function taxLabel(region?: string | null) {
  if (!region) return "Tax";
  if (region.toUpperCase() === "IN") return "GST";
  if (region.toUpperCase() === "EU") return "VAT";
  return "Tax";
}

/**
 * Generates a clean A4 PDF invoice (bright/fintech style) using pdf-lib.
 * Returns PDF bytes suitable for NextResponse(new Uint8Array(bytes), { headers... }).
 */
export async function buildInvoicePdf(invoice: InvoicePdfInput, opts?: { payUrl?: string }) {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const A4 = { w: 595.28, h: 841.89 };
  const margin = 44;

  const primary = rgb(0.184, 0.49, 1); // ~ #2F7DFF
  const ink = rgb(0.06, 0.09, 0.16);
  const muted = rgb(0.39, 0.45, 0.55);
  const soft = rgb(0.965, 0.98, 1); // ~ #F6FAFF
  const border = rgb(0.88, 0.91, 0.94);

  const subtotal = n(invoice.subtotal);
  const taxTotal = n(invoice.taxTotal);
  const total = n(invoice.total);

  const cols = {
    descX: margin,
    qtyX: 355,
    unitX: 405,
    lineX: 520,
  };

  function newPage() {
    const page = pdf.addPage([A4.w, A4.h]);

    // header bar
    page.drawRectangle({
      x: 0,
      y: A4.h - 90,
      width: A4.w,
      height: 90,
      color: soft,
    });
    page.drawLine({
      start: { x: 0, y: A4.h - 90 },
      end: { x: A4.w, y: A4.h - 90 },
      thickness: 1,
      color: border,
    });

    // brand mark
    page.drawRectangle({
      x: margin,
      y: A4.h - 68,
      width: 34,
      height: 34,
      color: primary,
      borderRadius: 10 as any, // pdf-lib types don't include borderRadius; safe to ignore in TS with "as any"
    } as any);
    page.drawText("S", {
      x: margin + 12,
      y: A4.h - 56,
      font: bold,
      size: 16,
      color: rgb(1, 1, 1),
    });

    page.drawText(invoice.business.name ?? "Business", {
      x: margin + 48,
      y: A4.h - 50,
      font: bold,
      size: 14,
      color: ink,
    });

    const gst = invoice.business.gstVatNumber ? `GST/VAT: ${invoice.business.gstVatNumber}` : "";
    if (gst) {
      page.drawText(gst, {
        x: margin + 48,
        y: A4.h - 66,
        font,
        size: 9,
        color: muted,
      });
    }

    page.drawText("INVOICE", {
      x: A4.w - margin - 80,
      y: A4.h - 52,
      font: bold,
      size: 14,
      color: ink,
    });

    return page;
  }

  let page = newPage();
  let y = A4.h - 120;

  // Invoice meta blocks
  drawLabelValue(page, font, bold, margin, y, "Invoice #", invoice.number);
  drawLabelValue(page, font, bold, margin + 170, y, "Issue Date", fmtDate(invoice.issueDate));
  drawLabelValue(page, font, bold, margin + 310, y, "Due Date", fmtDate(invoice.dueDate));
  y -= 56;

  drawHr(page, margin, y, A4.w - margin * 2);
  y -= 20;

  // Bill to
  page.drawText("Bill To", { x: margin, y, size: 10, font: bold, color: ink });
  y -= 14;

  const billToLines = [
    invoice.client.name,
    invoice.client.email ? invoice.client.email : null,
    invoice.client.phone ? invoice.client.phone : null,
    invoice.client.address ? invoice.client.address : null,
  ].filter(Boolean) as string[];

  for (const line of billToLines) {
    page.drawText(line, { x: margin, y, size: 10, font, color: muted });
    y -= 14;
  }

  y -= 10;

  // Items table header
  const tableTop = y;
  page.drawRectangle({
    x: margin,
    y: tableTop - 18,
    width: A4.w - margin * 2,
    height: 24,
    color: soft,
    borderColor: border,
    borderWidth: 1,
  });

  page.drawText("DESCRIPTION", { x: cols.descX + 8, y: tableTop - 10, size: 9, font: bold, color: muted });
  page.drawText("QTY",         { x: cols.qtyX,      y: tableTop - 10, size: 9, font: bold, color: muted });
  page.drawText("UNIT",        { x: cols.unitX,     y: tableTop - 10, size: 9, font: bold, color: muted });
  page.drawText("TOTAL",       { x: cols.lineX,     y: tableTop - 10, size: 9, font: bold, color: muted });

  y = tableTop - 34;

  // Items
  const rowHeight = 18;
  const descMaxWidth = cols.qtyX - cols.descX - 18;

  for (const it of invoice.items ?? []) {
    const descLines = wrapText(it.description ?? "", font, 10, descMaxWidth);
    const linesHeight = Math.max(1, descLines.length) * 12;

    // page break if needed
    if (y - (linesHeight + 16) < margin + 160) {
      page = newPage();
      y = A4.h - 130;

      // redraw table header
      page.drawRectangle({
        x: margin,
        y: y - 18,
        width: A4.w - margin * 2,
        height: 24,
        color: soft,
        borderColor: border,
        borderWidth: 1,
      });
      page.drawText("DESCRIPTION", { x: cols.descX + 8, y: y - 10, size: 9, font: bold, color: muted });
      page.drawText("QTY",         { x: cols.qtyX,      y: y - 10, size: 9, font: bold, color: muted });
      page.drawText("UNIT",        { x: cols.unitX,     y: y - 10, size: 9, font: bold, color: muted });
      page.drawText("TOTAL",       { x: cols.lineX,     y: y - 10, size: 9, font: bold, color: muted });
      y -= 34;
    }

    // row top line
    page.drawLine({
      start: { x: margin, y: y + 10 },
      end: { x: A4.w - margin, y: y + 10 },
      thickness: 1,
      color: rgb(0.93, 0.94, 0.96),
    });

    // description lines
    let dy = 0;
    for (const line of descLines) {
      page.drawText(line, { x: cols.descX + 8, y: y - dy, size: 10, font, color: ink });
      dy += 12;
    }

    page.drawText(String(it.quantity ?? 0), {
      x: cols.qtyX,
      y: y,
      size: 10,
      font,
      color: ink,
    });

    page.drawText(fmtMoney(n(it.unitPrice), invoice.currency), {
      x: cols.unitX,
      y: y,
      size: 10,
      font,
      color: ink,
    });

    page.drawText(fmtMoney(n(it.lineTotal), invoice.currency), {
      x: cols.lineX,
      y: y,
      size: 10,
      font: bold,
      color: ink,
    });

    // tax line (small)
    const tr = n(it.taxRate);
    if (tr > 0) {
      page.drawText(`${taxLabel(invoice.business.region)} ${tr.toFixed(2)}%`, {
        x: cols.descX + 8,
        y: y - dy,
        size: 8.5,
        font,
        color: muted,
      });
      y -= Math.max(rowHeight, dy + 14);
    } else {
      y -= Math.max(rowHeight, dy + 6);
    }
  }

  // Bottom line
  page.drawLine({
    start: { x: margin, y: y + 10 },
    end: { x: A4.w - margin, y: y + 10 },
    thickness: 1,
    color: rgb(0.93, 0.94, 0.96),
  });

  // Totals box (right)
  const totalsY = Math.max(margin + 140, y - 20);
  const boxW = 240;
  const boxX = A4.w - margin - boxW;

  page.drawRectangle({
    x: boxX,
    y: totalsY,
    width: boxW,
    height: 96,
    color: rgb(1, 1, 1),
    borderColor: border,
    borderWidth: 1,
  });

  const tx = boxX + 14;
  let ty = totalsY + 72;

  page.drawText("Subtotal", { x: tx, y: ty, font, size: 10, color: muted });
  page.drawText(fmtMoney(subtotal, invoice.currency), {
    x: boxX + boxW - 14 - bold.widthOfTextAtSize(fmtMoney(subtotal, invoice.currency), 10),
    y: ty,
    font: bold,
    size: 10,
    color: ink,
  });
  ty -= 18;

  const taxName = taxLabel(invoice.business.region);
  page.drawText(taxName, { x: tx, y: ty, font, size: 10, color: muted });
  page.drawText(fmtMoney(taxTotal, invoice.currency), {
    x: boxX + boxW - 14 - bold.widthOfTextAtSize(fmtMoney(taxTotal, invoice.currency), 10),
    y: ty,
    font: bold,
    size: 10,
    color: ink,
  });
  ty -= 14;

  page.drawLine({
    start: { x: boxX + 12, y: ty },
    end: { x: boxX + boxW - 12, y: ty },
    thickness: 1,
    color: border,
  });
  ty -= 16;

  page.drawText("Total", { x: tx, y: ty, font: bold, size: 12, color: ink });
  const totalStr = fmtMoney(total, invoice.currency);
  page.drawText(totalStr, {
    x: boxX + boxW - 14 - bold.widthOfTextAtSize(totalStr, 12),
    y: ty,
    font: bold,
    size: 12,
    color: ink,
  });

  // Notes
  if (invoice.notes && invoice.notes.trim()) {
    const noteTop = totalsY - 22;
    const noteLines = wrapText(invoice.notes.trim(), font, 10, A4.w - margin * 2);
    let ny = noteTop;

    if (ny - (noteLines.length * 12 + 24) < margin) {
      page = newPage();
      ny = A4.h - 130;
    }

    page.drawText("Notes", { x: margin, y: ny, font: bold, size: 10, color: ink });
    ny -= 14;
    for (const line of noteLines) {
      page.drawText(line, { x: margin, y: ny, font, size: 10, color: muted });
      ny -= 12;
    }
  }

  // Pay URL (optional)
  if (opts?.payUrl) {
    const py = margin + 40;
    page.drawText("Pay Online:", { x: margin, y: py, font: bold, size: 9, color: muted });
    page.drawText(opts.payUrl, { x: margin + 70, y: py, font, size: 9, color: primary });
  }

  // Footer
  page.drawText("Generated by SmartBilling", {
    x: margin,
    y: margin - 10,
    font,
    size: 8.5,
    color: rgb(0.55, 0.6, 0.67),
  });

  return await pdf.save(); // Uint8Array
}