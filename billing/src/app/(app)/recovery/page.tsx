import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentBusinessIdByEmail } from "@/lib/current-business";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { fmtDate, money } from "@/lib/format";
import RecoveryActions from "./ui";
import { differenceInCalendarDays } from "date-fns";

function bucket(daysOverdue: number) {
  if (daysOverdue <= 0) return "Not due";
  if (daysOverdue <= 7) return "0–7 days";
  if (daysOverdue <= 30) return "8–30 days";
  if (daysOverdue <= 60) return "31–60 days";
  return "61+ days";
}

export default async function RecoveryPage() {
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

  const invoices = await prisma.invoice.findMany({
    where: { businessId, status: { in: ["PENDING", "OVERDUE"] } },
    include: { client: true },
    orderBy: { dueDate: "asc" },
    take: 200,
  });

  const rows = invoices.map((inv) => {
    const days = differenceInCalendarDays(now, inv.dueDate); // + means overdue
    const status = inv.status === "PENDING" && inv.dueDate < now ? "OVERDUE" : inv.status;
    return { inv, daysOverdue: Math.max(0, days), status, aging: bucket(Math.max(0, days)) };
  });

  const pending = rows.filter((r) => r.status === "PENDING");
  const overdue = rows.filter((r) => r.status === "OVERDUE");

  const pendingAmt = pending.reduce((s, r) => s + Number(r.inv.total), 0);
  const overdueAmt = overdue.reduce((s, r) => s + Number(r.inv.total), 0);

  const buckets = ["0–7 days", "8–30 days", "31–60 days", "61+ days"] as const;
  const bucketAgg = Object.fromEntries(
    buckets.map((b) => [b, overdue.filter((x) => x.aging === b).reduce((s, x) => s + Number(x.inv.total), 0)])
  ) as Record<(typeof buckets)[number], number>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-3xl font-extrabold">Smart Payment Recovery</div>
          <div className="mt-1 text-sm text-slate-500">Automated reminders and payment aging to reduce overdue invoices.</div>
        </div>
        <form action="/api/cron/reminders" method="post">
          <Button variant="secondary">Run Reminder Check (Admin)</Button>
        </form>
      </div>

      <div className="grid gap-5 md:grid-cols-4">
        <Card className="p-6">
          <div className="text-xs font-semibold text-slate-500">PENDING INVOICES</div>
          <div className="mt-2 text-3xl font-extrabold">{money(pendingAmt, currency)}</div>
          <div className="mt-2 text-sm text-slate-500">{pending.length} invoices pending</div>
        </Card>
        <Card className="p-6">
          <div className="text-xs font-semibold text-slate-500">OVERDUE</div>
          <div className="mt-2 text-3xl font-extrabold text-red-700">{money(overdueAmt, currency)}</div>
          <div className="mt-2 text-sm text-slate-500">{overdue.length} invoices overdue</div>
        </Card>
        <Card className="p-6">
          <div className="text-xs font-semibold text-slate-500">0–7 DAYS</div>
          <div className="mt-2 text-3xl font-extrabold">{money(bucketAgg["0–7 days"], currency)}</div>
          <div className="mt-2 text-sm text-slate-500">Early overdue</div>
        </Card>
        <Card className="p-6">
          <div className="text-xs font-semibold text-slate-500">61+ DAYS</div>
          <div className="mt-2 text-3xl font-extrabold">{money(bucketAgg["61+ days"], currency)}</div>
          <div className="mt-2 text-sm text-slate-500">High risk</div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-slate-200/60 px-6 py-4">
          <div className="text-sm font-extrabold">Payment Aging View</div>
          <div className="mt-1 text-sm text-slate-500">Focus reminders based on overdue aging buckets.</div>
        </div>

        <div className="px-6 py-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-slate-500">
              <tr className="border-b border-slate-200/60">
                <th className="py-3">INVOICE</th>
                <th className="py-3">CLIENT</th>
                <th className="py-3">DUE DATE</th>
                <th className="py-3">AGING</th>
                <th className="py-3">AMOUNT</th>
                <th className="py-3">STATUS</th>
                <th className="py-3 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {rows
                .sort((a, b) => b.daysOverdue - a.daysOverdue)
                .map(({ inv, daysOverdue, aging, status }) => (
                  <tr key={inv.id} className="border-b border-slate-200/40 last:border-b-0">
                    <td className="py-4 font-semibold">#{inv.number}</td>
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
                    <td className="py-4 text-slate-600">{fmtDate(inv.dueDate)}</td>
                    <td className="py-4">
                      <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
                        {status === "OVERDUE" ? `${aging} (${daysOverdue}d)` : "Not due"}
                      </span>
                    </td>
                    <td className="py-4 font-extrabold">{money(Number(inv.total), inv.currency)}</td>
                    <td className="py-4"><StatusBadge status={status as any} /></td>
                    <td className="py-4 text-right">
                      <RecoveryActions businessId={businessId} invoiceId={inv.id} />
                    </td>
                  </tr>
                ))}

              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500">
                    No pending/overdue invoices. Great job.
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