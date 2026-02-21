import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assertBusinessMember } from "@/lib/access";

function csvEscape(v: unknown) {
  const s = String(v ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) return `"${s.replaceAll('"', '""')}"`;
  return s;
}

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const businessId = searchParams.get("businessId");
  const from = new Date(searchParams.get("from") ?? Date.now() - 30 * 24 * 3600 * 1000);
  const to = new Date(searchParams.get("to") ?? Date.now());

  if (!businessId) return NextResponse.json({ error: "businessId required" }, { status: 400 });

  try {
    await assertBusinessMember(session.user.email, businessId);
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const biz = await prisma.business.findUnique({
    where: { id: businessId },
    select: { currency: true, region: true },
  });
  const currency = biz?.currency ?? "USD";
  const region = biz?.region ?? "US";

  const taxRule = await prisma.taxRule.findFirst({
    where: { businessId, region, active: true },
    orderBy: { rate: "desc" },
    select: { rate: true, name: true },
  });

  const taxRate = Number(taxRule?.rate ?? 0);
  const taxName = taxRule?.name ?? (region === "IN" ? "GST" : "VAT");

  const [collectedAgg, expAgg] = await Promise.all([
    prisma.invoice.aggregate({
      where: { businessId, status: "PAID", issueDate: { gte: from, lte: to } },
      _sum: { taxTotal: true, total: true },
    }),
    prisma.expense.aggregate({
      where: { businessId, expenseDate: { gte: from, lte: to } },
      _sum: { amount: true },
    }),
  ]);

  const taxCollected = Number(collectedAgg._sum.taxTotal ?? 0);
  const expenseTotal = Number(expAgg._sum.amount ?? 0);
  const taxPaidEstimated = expenseTotal * (taxRate / 100);

  const rows = [
    ["taxType", taxName],
    ["taxRatePercent", taxRate.toFixed(2)],
    ["currency", currency],
    ["from", from.toISOString()],
    ["to", to.toISOString()],
    ["taxCollected", taxCollected.toFixed(2)],
    ["taxPaidEstimated", taxPaidEstimated.toFixed(2)],
    ["salesTotal", Number(collectedAgg._sum.total ?? 0).toFixed(2)],
    ["expenseTotal", expenseTotal.toFixed(2)],
  ];

  const csv = [["key", "value"], ...rows].map((r) => r.map(csvEscape).join(",")).join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="smartbilling-tax-report.csv"`,
    },
  });
}