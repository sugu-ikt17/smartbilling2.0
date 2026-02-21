import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assertBusinessMember } from "@/lib/access";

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

  const category = searchParams.get("category") || undefined;
  const status = searchParams.get("status") || undefined;

  const expenses = await prisma.expense.findMany({
    where: {
      businessId,
      ...(category && category !== "ALL" ? { category } : {}),
      ...(status && status !== "ALL" ? { status: status as any } : {}),
    },
    orderBy: { expenseDate: "desc" },
    take: 200,
  });

  return NextResponse.json({ expenses });
}

const createSchema = z.object({
  businessId: z.string(),
  vendor: z.string().min(2),
  category: z.string().min(2),
  amount: z.coerce.number().positive(),
  status: z.enum(["PAID", "PENDING", "OVERDUE"]).default("PAID"),
  expenseDate: z.string(), // yyyy-mm-dd
  receiptUrl: z.string().url().optional().or(z.literal("")).nullable(),
  notes: z.string().optional().or(z.literal("")).nullable(),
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

  const biz = await prisma.business.findUnique({
    where: { id: body.businessId },
    select: { currency: true },
  });

  const expense = await prisma.expense.create({
    data: {
      businessId: body.businessId,
      vendor: body.vendor,
      category: body.category,
      amount: body.amount,
      currency: biz?.currency ?? "USD",
      status: body.status as any,
      expenseDate: new Date(body.expenseDate),
      receiptUrl: body.receiptUrl ? String(body.receiptUrl) : null,
      notes: body.notes ? String(body.notes) : null,
    },
  });

  return NextResponse.json({ expense }, { status: 201 });
}