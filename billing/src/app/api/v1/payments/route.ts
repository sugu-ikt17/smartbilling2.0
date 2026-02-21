import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assertBusinessMember } from "@/lib/access";
import { reconcileInvoicePaidStatus } from "@/lib/reconcile";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const businessId = searchParams.get("businessId");
  if (!businessId) return NextResponse.json({ error: "businessId required" }, { status: 400 });

  try {
    await assertBusinessMember(session.user.email, businessId);
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const days = Number(searchParams.get("days") ?? "30");
  const from = new Date();
  from.setDate(from.getDate() - Math.max(1, Math.min(days, 365)));

  const payments = await prisma.payment.findMany({
    where: { businessId, createdAt: { gte: from } },
    include: {
      invoice: {
        include: { client: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ payments });
}

const createSchema = z.object({
  businessId: z.string(),
  invoiceId: z.string().optional().nullable(),
  provider: z.enum(["STRIPE", "RAZORPAY", "MANUAL"]).default("MANUAL"),
  status: z.enum(["PENDING", "SUCCEEDED", "FAILED", "REFUNDED"]).default("SUCCEEDED"),
  amount: z.coerce.number().positive(),
  currency: z.string().min(3).optional(),
  providerRef: z.string().optional().nullable(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = createSchema.parse(await req.json());

  try {
    await assertBusinessMember(session.user.email, body.businessId);
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let currency = body.currency;
  if (!currency) {
    const biz = await prisma.business.findUnique({
      where: { id: body.businessId },
      select: { currency: true },
    });
    currency = biz?.currency ?? "USD";
  }

  // Create payment record
  const payment = await prisma.payment.create({
    data: {
      businessId: body.businessId,
      invoiceId: body.invoiceId ?? null,
      provider: body.provider,
      status: body.status,
      amount: body.amount,
      currency,
      providerRef: body.providerRef ?? null,
      paidAt: body.status === "SUCCEEDED" ? new Date() : null,
    },
    include: {
      invoice: { include: { client: true } },
    },
  });

  // Auto reconcile
  if (payment.invoiceId && payment.status === "SUCCEEDED") {
    await reconcileInvoicePaidStatus(payment.invoiceId);
  }

  return NextResponse.json({ payment }, { status: 201 });
}