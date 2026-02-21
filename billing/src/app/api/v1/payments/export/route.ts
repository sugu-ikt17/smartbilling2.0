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
    include: { invoice: { include: { client: true } } },
    orderBy: { createdAt: "desc" },
    take: 5000,
  });

  const header = [
    "createdAt",
    "status",
    "provider",
    "amount",
    "currency",
    "invoiceNumber",
    "clientName",
    "clientEmail",
    "providerRef",
  ];

  const rows = payments.map((p) => [
    p.createdAt.toISOString(),
    p.status,
    p.provider,
    Number(p.amount).toFixed(2),
    p.currency,
    p.invoice?.number ?? "",
    p.invoice?.client?.name ?? "",
    p.invoice?.client?.email ?? "",
    p.providerRef ?? "",
  ]);

  const csv = [header, ...rows].map((r) => r.map(csvEscape).join(",")).join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="payments-last-${days}-days.csv"`,
    },
  });
}