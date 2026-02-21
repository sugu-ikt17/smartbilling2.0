import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentBusinessIdByEmail } from "@/lib/current-business";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { money, fmtDate } from "@/lib/format";
import TaxSettings from "./ui";

export default async function GstVatPage() {
  const session = await auth();
  if (!session?.user?.email) redirect("/login");

  const businessId = await getCurrentBusinessIdByEmail(session.user.email);
  if (!businessId) redirect("/signup");

  const biz = await prisma.business.findUnique({
    where: { id: businessId },
    select: { currency: true, region: true },
  });
  const currency = biz?.currency ?? "USD";
  const region = biz?.region ?? "US";

  const now = new Date();
  const from = new Date(now.getFullYear(), now.getMonth(), 1);

  const active = await prisma.taxRule.findFirst({
    where: { businessId, region, active: true },
    orderBy: { rate: "desc" },
  });

  const [taxAgg, salesAgg, expAgg] = await Promise.all([
    prisma.invoice.aggregate({
      where: { businessId, status: "PAID", issueDate: { gte: from, lte: now } },
      _sum: { taxTotal: true },
    }),
    prisma.invoice.aggregate({
      where: { businessId, status: "PAID", issueDate: { gte: from, lte: now } },
      _sum: { total: true },
    }),
    prisma.expense.aggregate({
      where: { businessId, expenseDate: { gte: from, lte: now } },
      _sum: { amount: true },
    }),
  ]);

  const rate = Number(active?.rate ?? 0);
  const taxName = active?.name ?? (region === "IN" ? "GST" : "VAT");

  const taxCollected = Number(taxAgg._sum.taxTotal ?? 0);
  const salesTotal = Number(salesAgg._sum.total ?? 0);
  const expenseTotal = Number(expAgg._sum.amount ?? 0);

  // Estimate input tax (you can extend schema later for exact per-expense tax)
  const taxPaidEstimated = expenseTotal * (rate / 100);
  const taxNet = taxCollected - taxPaidEstimated;

  const taxUrl = `/api/v1/reports/tax?businessId=${businessId}&from=${from.toISOString()}&to=${now.toISOString()}`;

  const recent = await prisma.invoice.findMany({
    where: { businessId, issueDate: { gte: from, lte: now } },
    include: { client: true },
    orderBy: { issueDate: "desc" },
    take: 10,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-3xl font-extrabold">GST / VAT Compliance</div>
          <div className="mt-1 text-sm text-slate-500">Tax calculation, summaries, and downloadable reports.</div>
        </div>
        <a href={taxUrl}>
          <Button className="px-6">Download Tax Report</Button>
        </a>
      </div>

      <div className="grid gap-5 md:grid-cols-4">
        <Card className="p-6">
          <div className="text-xs font-semibold text-slate-500">TAX COLLECTED</div>
          <div className="mt-2 text-3xl font-extrabold">{money(taxCollected, currency)}</div>
          <div className="mt-2 text-sm text-slate-500">{taxName} this month</div>
        </Card>

        <Card className="p-6">
          <div className="text-xs font-semibold text-slate-500">TAX PAID (EST.)</div>
          <div className="mt-2 text-3xl font-extrabold">{money(taxPaidEstimated, currency)}</div>
          <div className="mt-2 text-sm text-slate-500">Estimated input tax</div>
        </Card>

        <Card className="p-6">
          <div className="text-xs font-semibold text-slate-500">NET TAX</div>
          <div className="mt-2 text-3xl font-extrabold">{money(taxNet, currency)}</div>
          <div className="mt-2 text-sm text-slate-500">Collected − Paid</div>
        </Card>

        <Card className="p-6">
          <div className="text-xs font-semibold text-slate-500">SALES TOTAL</div>
          <div className="mt-2 text-3xl font-extrabold">{money(salesTotal, currency)}</div>
          <div className="mt-2 text-sm text-slate-500">Paid invoices</div>
        </Card>
      </div>

      <TaxSettings businessId={businessId} region={region} />

      <Card className="overflow-hidden">
        <div className="border-b border-slate-200/60 px-6 py-4">
          <div className="text-sm font-extrabold">Invoice Tax Breakup (This Month)</div>
        </div>

        <div className="px-6 py-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-slate-500">
              <tr className="border-b border-slate-200/60">
                <th className="py-3">INVOICE</th>
                <th className="py-3">CLIENT</th>
                <th className="py-3">DATE</th>
                <th className="py-3">SUBTOTAL</th>
                <th className="py-3">TAX</th>
                <th className="py-3">TOTAL</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((inv) => (
                <tr key={inv.id} className="border-b border-slate-200/40 last:border-b-0">
                  <td className="py-4 font-semibold">#{inv.number}</td>
                  <td className="py-4 font-semibold">{inv.client.name}</td>
                  <td className="py-4 text-slate-600">{fmtDate(inv.issueDate)}</td>
                  <td className="py-4">{money(Number(inv.subtotal), inv.currency)}</td>
                  <td className="py-4">{money(Number(inv.taxTotal), inv.currency)}</td>
                  <td className="py-4 font-extrabold">{money(Number(inv.total), inv.currency)}</td>
                </tr>
              ))}
              {recent.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No invoices in this range.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}