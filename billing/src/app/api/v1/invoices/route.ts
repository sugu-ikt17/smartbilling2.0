import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { nextInvoiceNumber } from "@/lib/invoice-number";
import { calcInvoiceTotals, getActiveTaxRate } from "@/lib/tax";

const createSchema = z.object({
  businessId: z.string(),
  clientId: z.string(),
  dueDate: z.string(),
  notes: z.string().optional(),
  items: z.array(z.object({
    description: z.string().min(1),
    quantity: z.number().int().positive(),
    unitPrice: z.number().nonnegative(),
  })).min(1),
});

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const businessId = searchParams.get("businessId")!;
  const status = searchParams.get("status") ?? undefined;

  const invoices = await prisma.invoice.findMany({
    where: { businessId, ...(status ? { status: status as any } : {}) },
    include: { client: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ invoices });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = createSchema.parse(await req.json());
  const business = await prisma.business.findUnique({ where: { id: body.businessId } });
  if (!business) return NextResponse.json({ error: "Business not found" }, { status: 404 });

  const taxRate = await getActiveTaxRate(business.id, business.region);

  const items = body.items.map((it) => {
    const line = it.quantity * it.unitPrice;
    const lineTax = line * (taxRate / 100);
    return {
      description: it.description,
      quantity: it.quantity,
      unitPrice: it.unitPrice,
      taxRate,
      lineTotal: line + lineTax,
    };
  });

  const totals = calcInvoiceTotals(items.map(i => ({ quantity: i.quantity, unitPrice: i.unitPrice, taxRate: i.taxRate })));
  const number = await nextInvoiceNumber(business.id);

  const invoice = await prisma.invoice.create({
    data: {
      businessId: business.id,
      clientId: body.clientId,
      number,
      status: "PENDING",
      dueDate: new Date(body.dueDate),
      notes: body.notes,
      subtotal: totals.subtotal,
      taxTotal: totals.taxTotal,
      total: totals.total,
      currency: business.currency,
      region: business.region,
      items: { create: items },
    },
    include: { client: true, items: true },
  });

  return NextResponse.json({ invoice }, { status: 201 });
}