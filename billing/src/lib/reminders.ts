import { differenceInCalendarDays } from "date-fns";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/mail";
import { createPayToken } from "@/lib/paylink";

export type ReminderStage =
  | "BEFORE_DUE_3"
  | "DUE_TODAY"
  | "OVERDUE_3"
  | "OVERDUE_7"
  | "OVERDUE_14_FINAL"
  | "MANUAL";

export function stageForInvoice(dueDate: Date, now = new Date()): ReminderStage | null {
  const days = differenceInCalendarDays(dueDate, now); // + => before due, - => overdue
  if (days === 3) return "BEFORE_DUE_3";
  if (days === 0) return "DUE_TODAY";
  if (days === -3) return "OVERDUE_3";
  if (days === -7) return "OVERDUE_7";
  if (days === -14) return "OVERDUE_14_FINAL";
  return null;
}

export async function sendInvoiceReminderEmail(opts: {
  businessId: string;
  invoiceId: string;
  stage: ReminderStage;
}) {
  const invoice = await prisma.invoice.findUnique({
    where: { id: opts.invoiceId },
    include: { client: true, business: true },
  });
  if (!invoice) throw new Error("INVOICE_NOT_FOUND");
  if (!invoice.client.email) throw new Error("CLIENT_EMAIL_MISSING");

  // prevent duplicates (per stage/channel)
  const existing = await prisma.reminderLog.findUnique({
    where: { invoiceId_stage_channel: { invoiceId: invoice.id, stage: opts.stage, channel: "EMAIL" } },
  });
  if (existing) return { ok: true, skipped: true };

  const baseUrl = process.env.APP_BASE_URL ?? "http://localhost:3000";
  const token = await createPayToken({ invoiceId: invoice.id, businessId: invoice.businessId });
  const payUrl = `${baseUrl}/pay?token=${encodeURIComponent(token)}`;

  const subjectMap: Record<ReminderStage, string> = {
    BEFORE_DUE_3: `Reminder: Invoice ${invoice.number} due soon`,
    DUE_TODAY: `Invoice ${invoice.number} is due today`,
    OVERDUE_3: `Overdue: Invoice ${invoice.number} - please pay`,
    OVERDUE_7: `2nd Reminder: Invoice ${invoice.number} is overdue`,
    OVERDUE_14_FINAL: `Final Notice: Invoice ${invoice.number} is overdue`,
    MANUAL: `Reminder: Invoice ${invoice.number}`,
  };

  const html = `
  <div style="font-family: Inter, Arial, sans-serif; line-height:1.5; color:#0f172a">
    <h2 style="margin:0 0 12px 0;">SmartBilling payment reminder</h2>
    <p style="margin:0 0 10px 0;">Hi ${invoice.client.name},</p>
    <p style="margin:0 0 10px 0;">
      This is a reminder regarding invoice <b>${invoice.number}</b> for
      <b>${invoice.currency} ${Number(invoice.total).toFixed(2)}</b>.
    </p>
    <p style="margin:0 0 14px 0;">
      Due date: <b>${invoice.dueDate.toDateString()}</b>
    </p>
    <a href="${payUrl}" style="display:inline-block; background:#2F7DFF; color:#fff; text-decoration:none; padding:12px 18px; border-radius:999px; font-weight:700;">
      Pay Now
    </a>
    <p style="margin:14px 0 0 0; color:#64748b; font-size:12px;">
      If you already paid, you can ignore this email.
    </p>
  </div>`;

  await sendEmail({ to: invoice.client.email, subject: subjectMap[opts.stage], html });

  await prisma.reminderLog.create({
    data: {
      businessId: invoice.businessId,
      invoiceId: invoice.id,
      stage: opts.stage,
      channel: "EMAIL",
      sentTo: invoice.client.email,
    },
  });

  return { ok: true };
}