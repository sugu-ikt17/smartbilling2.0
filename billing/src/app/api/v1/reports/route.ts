import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assertBusinessMember } from "@/lib/access";

function parseDate(s: string | null, fallback: Date) {
  if (!s) return fallback;
  const d = new Date(s);
  return isNaN(d.getTime()) ? fallback : d;
}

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

  const now = new Date();
  const to = parseDate(searchParams.get("to"), now);
  const from = parseDate(searchParams.get("from"), new Date(now.getTime() - 30 * 24 * 3600 * 1000));

  const business = await prisma.business.findUnique({
    where: { id: businessId },
    select: { currency: true, region: true },
  });
  const currency = business?.currency ?? "USD";
  const region = business?.region ?? "US";

  const taxRule = await prisma.taxRule.findFirst({
    where: { businessId, region, active: true },
    orderBy: { rate: "desc" },
    select: { rate: true, name: true },
  });
  const taxRate = Number(taxRule?.rate ?? 0);
  const taxName = taxRule?.name ?? (region === "IN" ? "GST" : "VAT");

  // aggregates
  const [revenueAgg, expenseAgg, pendingAgg, taxCollectedAgg] = await Promise.all([
    prisma.invoice.aggregate({
      where: { businessId, status: "PAID", issueDate: { gte: from, lte: to } },
      _sum: { total: true },
    }),
    prisma.expense.aggregate({
      where: { businessId, expenseDate: { gte: from, lte: to } },
      _sum: { amount: true },
    }),
    prisma.invoice.aggregate({
      where: { businessId, status: { in: ["PENDING", "OVERDUE"] } },
      _sum: { total: true },
    }),
    prisma.invoice.aggregate({
      where: { businessId, status: "PAID", issueDate: { gte: from, lte: to } },
      _sum: { taxTotal: true },
    }),
  ]);

  const totalRevenue = Number(revenueAgg._sum.total ?? 0);
  const totalExpenses = Number(expenseAgg._sum.amount ?? 0);
  const pendingInvoices = Number(pendingAgg._sum.total ?? 0);
  const netProfit = totalRevenue - totalExpenses;

  const taxCollected = Number(taxCollectedAgg._sum.taxTotal ?? 0);

  // Expenses don’t store input tax in schema; we estimate using active tax rule:
  const taxPaidEstimated = totalExpenses * (taxRate / 100);

  // timeseries (bucket by day label)
  const [paidInvoices, expenses] = await Promise.all([
    prisma.invoice.findMany({
      where: { businessId, status: "PAID", issueDate: { gte: from, lte: to } },
      select: { issueDate: true, total: true },
      orderBy: { issueDate: "asc" },
      take: 5000,
    }),
    prisma.expense.findMany({
      where: { businessId, expenseDate: { gte: from, lte: to } },
      select: { expenseDate: true, amount: true },
      orderBy: { expenseDate: "asc" },
      take: 5000,
    }),
  ]);

  const bucket = new Map<string, { label: string; revenue: number; expenses: number }>();

  function key(d: Date) {
    // yyyy-mm-dd
    return d.toISOString().slice(0, 10);
  }
  function label(d: Date) {
    return d.toLocaleDateString(undefined, { month: "short", day: "2-digit" });
  }

  for (const inv of paidInvoices) {
    const k = key(inv.issueDate);
    if (!bucket.has(k)) bucket.set(k, { label: label(inv.issueDate), revenue: 0, expenses: 0 });
    bucket.get(k)!.revenue += Number(inv.total);
  }
  for (const ex of expenses) {
    const k = key(ex.expenseDate);
    if (!bucket.has(k)) bucket.set(k, { label: label(ex.expenseDate), revenue: 0, expenses: 0 });
    bucket.get(k)!.expenses += Number(ex.amount);
  }

  const series = Array.from(bucket.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, v]) => v);

  return NextResponse.json({
    currency,
    from: from.toISOString(),
    to: to.toISOString(),
    totals: {
      totalRevenue,
      totalExpenses,
      netProfit,
      pendingInvoices,
    },
    tax: {
      name: taxName,
      rate: taxRate,
      taxCollected,
      taxPaidEstimated,
    },
    series,
  });
}