import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assertBusinessMember } from "@/lib/access";
import { sendInvoiceReminderEmail } from "@/lib/reminders";

const schema = z.object({
  businessId: z.string(),
  invoiceId: z.string(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = schema.parse(await req.json());

  try {
    await assertBusinessMember(session.user.email, body.businessId);
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const inv = await prisma.invoice.findUnique({ where: { id: body.invoiceId } });
  if (!inv) return NextResponse.json({ error: "Invoice not found" }, { status: 404 });

  await sendInvoiceReminderEmail({ businessId: body.businessId, invoiceId: body.invoiceId, stage: "MANUAL" });

  return NextResponse.json({ ok: true });
}