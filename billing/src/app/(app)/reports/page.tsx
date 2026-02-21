import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentBusinessIdByEmail } from "@/lib/current-business";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import RevenueVsExpenses from "@/components/charts/RevenueVsExpenses";
import CashflowDonut from "@/components/charts/CashflowDonut";
import { money } from "@/lib/format";

function parseRange(spFrom?: string, spTo?: string) {
  const now = new Date();
  const to = spTo ? new Date(spTo) : now;
  const from = spFrom ? new Date(spFrom) : new Date(now.getTime() - 30 * 24 * 3600 * 1000);
  return {
    from: isNaN(from.getTime()) ? new Date(now.getTime() - 30 * 24 * 3600 * 1000) : from,
    to: isNaN(to.getTime()) ? now : to,
  };
}

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.email) redirect("/login");

  const businessId = await getCurrentBusinessIdByEmail(session.user.email);
  if (!businessId) redirect("/signup");

  const sp = await searchParams;
  const { from, to } = parseRange(sp.from, sp.to);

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

  const [revAgg, expAgg, pendingAgg, taxAgg] = await Promise.all([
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

  const totalRevenue = Number(revAgg._sum.total ?? 0);
  const totalExpenses = Number(expAgg._sum.amount ?? 0);
  const pendingInvoices = Number(pendingAgg._sum.total ?? 0);
  const netProfit = totalRevenue - totalExpenses;

  const taxCollected = Number(taxAgg._sum.taxTotal ?? 0);
  const taxPaidEstimated = totalExpenses * (taxRate / 100);

  // series buckets (day)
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

  const key = (d: Date) => d.toISOString().slice(0, 10);
  const label = (d: Date) => d.toLocaleDateString(undefined, { month: "short", day: "2-digit" });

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

  // UI labels
  const fromLabel = from.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  const toLabel = to.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });

  const exportUrl = `/api/v1/reports/export?businessId=${businessId}&from=${from.toISOString()}&to=${to.toISOString()}`;
  const taxUrl = `/api/v1/reports/tax?businessId=${businessId}&from=${from.toISOString()}&to=${to.toISOString()}`;

  // “Total Volume” display like screenshot
  const totalVolume = totalRevenue + totalExpenses + pendingInvoices;
  const totalVolumeLabel = money(totalVolume, currency).replace(/\.00$/, "");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-slate-500">Reports / Overview</div>
          <div className="text-3xl font-extrabold">Reports &amp; Analytics</div>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm text-slate-700">
            {fromLabel} - {toLabel} ▾
          </div>
          <a href={exportUrl}>
            <Button className="px-6">Export All</Button>
          </a>
          <button className="grid h-11 w-11 place-items-center rounded-full border border-slate-200 bg-white text-slate-600">
            🔔
          </button>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <Card className="p-6">
          <div className="text-xs font-semibold text-slate-500">TOTAL REVENUE</div>
          <div className="mt-2 text-3xl font-extrabold">{money(totalRevenue, currency)}</div>
          <div className="mt-2 text-sm font-semibold text-emerald-700">
            +12.5% <span className="font-medium text-slate-500">vs last month</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="text-xs font-semibold text-slate-500">TOTAL EXPENSES</div>
          <div className="mt-2 text-3xl font-extrabold">{money(totalExpenses, currency)}</div>
          <div className="mt-2 text-sm font-semibold text-red-700">
            -4.2% <span className="font-medium text-slate-500">vs last month</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="text-xs font-semibold text-slate-500">NET PROFIT</div>
          <div className="mt-2 text-3xl font-extrabold">{money(netProfit, currency)}</div>
          <div className="mt-2 text-sm font-semibold text-emerald-700">
            +8.1% <span className="font-medium text-slate-500">vs last month</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="text-xs font-semibold text-slate-500">PENDING INVOICES</div>
          <div className="mt-2 text-3xl font-extrabold">{money(pendingInvoices, currency)}</div>
          <div className="mt-2 text-sm font-semibold text-red-700">
            -2.0% <span className="font-medium text-slate-500">outstanding</span>
          </div>
        </Card>
      </div>

      <RevenueVsExpenses data={series.length ? series : [{ label: "—", revenue: 0, expenses: 0 }]} />

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <div className="text-xl font-extrabold">GST/VAT Summary</div>

          <div className="grid gap-5 md:grid-cols-2">
            <Card className="p-6">
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-50 text-emerald-700 font-extrabold">
                  ↪
                </div>
                <div>
                  <div className="text-sm font-extrabold">Tax Collected</div>
                  <div className="text-xs text-slate-500">Total output tax from sales</div>
                </div>
              </div>
              <div className="mt-4 text-3xl font-extrabold">{money(taxCollected, currency)}</div>
              <a href={taxUrl} className="mt-4 inline-block">
                <Button variant="secondary" className="w-full px-6">Download Tax Report</Button>
              </a>
              <div className="mt-2 text-xs text-slate-500">{taxName} @ {taxRate.toFixed(2)}%</div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-2xl bg-red-50 text-red-700 font-extrabold">
                  ↩
                </div>
                <div>
                  <div className="text-sm font-extrabold">Tax Paid</div>
                  <div className="text-xs text-slate-500">Estimated input tax from expenses</div>
                </div>
              </div>
              <div className="mt-4 text-3xl font-extrabold">{money(taxPaidEstimated, currency)}</div>
              <a href={taxUrl} className="mt-4 inline-block">
                <Button variant="secondary" className="w-full px-6">Download Tax Report</Button>
              </a>
              <div className="mt-2 text-xs text-slate-500">
                Estimate uses active tax rule ({taxRate.toFixed(2)}%). For exact input tax, store tax per expense.
              </div>
            </Card>
          </div>
        </div>

        <CashflowDonut
          revenue={totalRevenue}
          expenses={totalExpenses}
          pending={pendingInvoices}
          totalLabel={totalVolumeLabel}
        />
      </div>
    </div>
  );
}