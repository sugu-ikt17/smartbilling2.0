import { Resend } from "resend";

const key = process.env.RESEND_API_KEY;

export async function sendEmail(opts: { to: string; subject: string; html: string }) {
  if (!key) {
    // dev-safe fallback
    console.warn("[mail] RESEND_API_KEY missing. Skipping email:", opts.subject, "->", opts.to);
    return { ok: true, skipped: true };
  }

  const resend = new Resend(key);
  const from = process.env.FROM_EMAIL ?? "SmartBilling <billing@localhost>";

  const r = await resend.emails.send({
    from,
    to: opts.to,
    subject: opts.subject,
    html: opts.html,
  });

  return { ok: true, id: r.data?.id };
}