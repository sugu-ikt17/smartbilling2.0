import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentBusinessIdByEmail } from "@/lib/current-business";
import StatCard from "@/components/app/StatCard";
import RevenueLine from "@/components/charts/RevenueLine";
import InflowOutflowBars from "@/components/charts/InflowOutflowBars";
import DataTable from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/Badge";

function money(n: number, currency: string) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(n);
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.email) redirect("/login");

  const businessId = await getCurrentBusinessIdByEmail(session.user.email);
  if (!businessId) redirect("/signup");

  const business = await prisma.business.findUnique({
    where: { id: businessId },
    select: { currency: true },
  });
  const currency = business?.currency ?? "USD";

  // Simple KPI queries
  const [paidTotal, pendingTotal, overdueTotal, expenseTotal] = await Promise.all([
    prisma.invoice.aggregate({ where: { businessId, status: "PAID" }, _sum: { total: true } }),
    prisma.invoice.aggregate({ where: { businessId, status: "PENDING" }, _sum: { total: true } }),
    prisma.invoice.aggregate({ where: { businessId, status: "OVERDUE" }, _sum: { total: true } }),
    prisma.expense.aggregate({ where: { businessId }, _sum: { amount: true } }),
  ]);

  const recent = await prisma.invoice.findMany({
    where: { businessId },
    include: { client: true },
    orderBy: { createdAt: "desc" },
    take: 8,
  });

  // Demo chart data (we’ll replace with real monthly grouping in Reports batch)
  const lineData = [
    { month: "JAN", revenue: 8200 },
    { month: "FEB", revenue: 12400 },
    { month: "MAR", revenue: 14200 },
    { month: "APR", revenue: 18900 },
    { month: "MAY", revenue: 15500 },
    { month: "JUN", revenue: 21200 },
  ];

  const barsData = [
    { month: "JAN", income: 8200, expense: 3100 },
    { month: "FEB", income: 12400, expense: 5200 },
    { month: "MAR", income: 9800, expense: 4100 },
    { month: "APR", income: 16700, expense: 4800 },
    { month: "MAY", income: 15500, expense: 6900 },
    { month: "JUN", income: 14200, expense: 3700 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value={money(Number(paidTotal._sum.total ?? 0), currency)}
          subtitle={<span>+12.5% <span className="text-slate-500 font-medium">vs last month</span></span>}
          tone="green"
        />
        <StatCard
          title="Pending"
          value={money(Number(pendingTotal._sum.total ?? 0), currency)}
          subtitle={<span>8 invoices pending</span>}
          tone="orange"
        />
        <StatCard
          title="Overdue"
          value={money(Number(overdueTotal._sum.total ?? 0), currency)}
          subtitle={<span className="uppercase">Critical Attention</span>}
          tone="red"
        />
        <StatCard
          title="Expenses"
          value={money(Number(expenseTotal._sum.amount ?? 0), currency)}
          subtitle={<span>+5.2% <span className="text-slate-500 font-medium">from last month</span></span>}
          tone="red"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <RevenueLine data={lineData} />
        <InflowOutflowBars data={barsData} />
      </div>

      <DataTable
        title="Recent Invoices"
        right={<a className="text-sm font-semibold text-[#2F7DFF]" href="/invoices">View All</a>}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-slate-500">
              <tr className="border-b border-slate-200/60">
                <th className="py-3">INVOICE #</th>
                <th className="py-3">CLIENT</th>
                <th className="py-3">AMOUNT</th>
                <th className="py-3">DATE</th>
                <th className="py-3">STATUS</th>
                <th className="py-3 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((inv) => (
                <tr key={inv.id} className="border-b border-slate-200/40 last:border-b-0">
                  <td className="py-4 font-semibold">#{inv.number}</td>
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 border border-slate-200 text-xs font-bold">
                        {inv.client.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="font-semibold">{inv.client.name}</div>
                    </div>
                  </td>
                  <td className="py-4 font-semibold">{money(Number(inv.total), inv.currency)}</td>
                  <td className="py-4 text-slate-600">{inv.issueDate.toDateString()}</td>
                  <td className="py-4">
                    <StatusBadge status={inv.status as any} />
                  </td>
                  <td className="py-4 text-right text-slate-400">⋮</td>
                </tr>
              ))}
              {recent.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No invoices yet. Create your first invoice.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </DataTable>
    </div>
  );
}