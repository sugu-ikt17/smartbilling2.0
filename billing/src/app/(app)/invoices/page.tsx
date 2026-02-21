import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentBusinessIdByEmail } from "@/lib/current-business";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { fmtDate, money } from "@/lib/format";
import Link from "next/link";

export default async function InvoicesPage() {
  const session = await auth();
  if (!session?.user?.email) redirect("/login");

  const businessId = await getCurrentBusinessIdByEmail(session.user.email);
  if (!businessId) redirect("/signup");

  const biz = await prisma.business.findUnique({
    where: { id: businessId },
    select: { currency: true },
  });
  const currency = biz?.currency ?? "USD";

  const now = new Date();

  // totals (similar to screenshot top cards)
  const [outstandingAgg, overdueAgg] = await Promise.all([
    prisma.invoice.aggregate({
      where: { businessId, status: { in: ["PENDING", "OVERDUE"] } },
      _sum: { total: true },
    }),
    prisma.invoice.aggregate({
      where: {
        businessId,
        OR: [
          { status: "OVERDUE" },
          { status: "PENDING", dueDate: { lt: now } },
        ],
      },
      _sum: { total: true },
    }),
  ]);

  // "Paid this month" - approximated by issueDate month (payment module will make this exact later)
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const paidThisMonthAgg = await prisma.invoice.aggregate({
    where: { businessId, status: "PAID", issueDate: { gte: startOfMonth } },
    _sum: { total: true },
  });

  const invoices = await prisma.invoice.findMany({
    where: { businessId },
    include: { client: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-3xl font-extrabold">Invoices Management</div>
          <div className="mt-1 text-sm text-slate-500">Review and manage your business transactions</div>
        </div>
        <Link href="/invoices/new">
          <Button className="px-6">+ Create Invoice</Button>
        </Link>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <Card className="p-5">
          <div className="text-sm text-slate-500">Total Outstanding</div>
          <div className="mt-2 text-3xl font-extrabold">
            {money(Number(outstandingAgg._sum.total ?? 0), currency)}
          </div>
          <div className="mt-2 text-sm font-semibold text-emerald-700">+12% <span className="font-medium text-slate-500">from last month</span></div>
        </Card>

        <Card className="p-5">
          <div className="text-sm text-slate-500">Paid This Month</div>
          <div className="mt-2 text-3xl font-extrabold">
            {money(Number(paidThisMonthAgg._sum.total ?? 0), currency)}
          </div>
          <div className="mt-2 text-sm font-semibold text-emerald-700">+5% <span className="font-medium text-slate-500">from last month</span></div>
        </Card>

        <Card className="p-5">
          <div className="text-sm text-slate-500">Overdue</div>
          <div className="mt-2 text-3xl font-extrabold">
            {money(Number(overdueAgg._sum.total ?? 0), currency)}
          </div>
          <div className="mt-2 text-sm font-semibold text-red-700">-2% <span className="font-medium text-slate-500">from last month</span></div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-slate-200/60 px-6 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-1 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-3">
              <span className="text-slate-400">🔎</span>
              <input className="w-full text-sm outline-none" placeholder="Search invoices, clients..." />
            </div>

            <div className="flex items-center gap-2">
              <div className="rounded-full border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
                All Statuses ▾
              </div>
              <div className="rounded-full border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
                Date Range 📅
              </div>
              <div className="grid h-11 w-11 place-items-center rounded-full border border-slate-200 bg-white text-slate-500">
                ≡
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-slate-500">
              <tr className="border-b border-slate-200/60">
                <th className="py-3">CLIENT</th>
                <th className="py-3">INVOICE ID</th>
                <th className="py-3">DATE</th>
                <th className="py-3">AMOUNT</th>
                <th className="py-3">STATUS</th>
                <th className="py-3 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => {
                const computedStatus =
                  inv.status === "PENDING" && inv.dueDate < now ? "OVERDUE" : inv.status;

                return (
                  <tr key={inv.id} className="border-b border-slate-200/40 last:border-b-0">
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 border border-slate-200 text-xs font-bold">
                          {inv.client.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-semibold">{inv.client.name}</div>
                          <div className="text-xs text-slate-500">{inv.client.email ?? "—"}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 font-semibold text-slate-700">#{inv.number}</td>
                    <td className="py-4 text-slate-600">{fmtDate(inv.issueDate)}</td>
                    <td className="py-4 font-extrabold">{money(Number(inv.total), inv.currency)}</td>
                    <td className="py-4">
                      <StatusBadge status={computedStatus as any} />
                    </td>
                    <td className="py-4 text-right">
                      <Link
                        href={`/invoices/${inv.id}`}
                        className="text-sm font-semibold text-[#2F7DFF]"
                      >
                        View
                      </Link>
                      <span className="mx-2 text-slate-300">|</span>
                      <a
                        href={`/api/v1/invoices/${inv.id}/pdf`}
                        className="text-sm font-semibold text-slate-700"
                      >
                        PDF
                      </a>
                    </td>
                  </tr>
                );
              })}

              {invoices.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No invoices yet. Click “Create Invoice”.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <div className="mt-5 flex items-center justify-between text-sm text-slate-500">
            <div>Showing 1 to {Math.min(50, invoices.length)} results</div>
            <div className="flex items-center gap-2">
              <div className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white">‹</div>
              <div className="grid h-10 w-10 place-items-center rounded-full bg-[#2F7DFF] text-white font-semibold">1</div>
              <div className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white">2</div>
              <div className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white">3</div>
              <div className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white">›</div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}