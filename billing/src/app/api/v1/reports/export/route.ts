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

  const [revAgg, expAgg, pendingAgg] = await Promise.all([
    prisma.invoice.aggregate({
      where: { businessId, status: "PAID", issueDate: { gte: from, lte: to } },
      _sum: { total: true, taxTotal: true },
    }),
    prisma.expense.aggregate({
      where: { businessId, expenseDate: { gte: from, lte: to } },
      _sum: { amount: true },
    }),
    prisma.invoice.aggregate({
      where: { businessId, status: { in: ["PENDING", "OVERDUE"] } },
      _sum: { total: true },
    }),
  ]);

  const rows = [
    ["from", from.toISOString()],
    ["to", to.toISOString()],
    ["totalRevenue", Number(revAgg._sum.total ?? 0).toFixed(2)],
    ["totalExpenses", Number(expAgg._sum.amount ?? 0).toFixed(2)],
    ["pendingInvoices", Number(pendingAgg._sum.total ?? 0).toFixed(2)],
    ["taxCollected", Number(revAgg._sum.taxTotal ?? 0).toFixed(2)],
  ];

  const csv = [["key", "value"], ...rows].map((r) => r.map(csvEscape).join(",")).join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="smartbilling-report.csv"`,
    },
  });
}