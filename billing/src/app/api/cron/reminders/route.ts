import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendInvoiceReminderEmail } from "@/lib/reminders";
import { differenceInCalendarDays } from "date-fns";

export async function POST(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const now = new Date();

  const pending = await prisma.invoice.findMany({
    where: { status: { in: ["PENDING", "OVERDUE"] } },
    include: { client: true, business: true },
    take: 200,
  });

  let sent = 0;

  for (const inv of pending) {
    const days = differenceInCalendarDays(inv.dueDate, now); // negative => overdue

    const shouldSend =
      days === 3 || days === 0 || days === -3 || days === -7;

    if (!shouldSend) continue;
    if (!inv.client.email) continue;

    // Mark overdue automatically
    if (days < 0 && inv.status !== "OVERDUE") {
      await prisma.invoice.update({ where: { id: inv.id }, data: { status: "OVERDUE" } });
    }

    await sendInvoiceReminderEmail(inv);
    sent++;
  }

  return NextResponse.json({ ok: true, sent });
}