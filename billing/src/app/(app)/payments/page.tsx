import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentBusinessIdByEmail } from "@/lib/current-business";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { fmtDate, money } from "@/lib/format";
import Link from "next/link";

export default async function PaymentsPage() {
  const session = await auth();
  if (!session?.user?.email) redirect("/login");

  const businessId = await getCurrentBusinessIdByEmail(session.user.email);
  if (!businessId) redirect("/signup");

  const biz = await prisma.business.findUnique({
    where: { id: businessId },
    select: { currency: true },
  });
  const currency = biz?.currency ?? "USD";

  const days = 30;
  const from = new Date();
  from.setDate(from.getDate() - days);

  const payments = await prisma.payment.findMany({
    where: { businessId, createdAt: { gte: from } },
    include: {
      invoice: { include: { client: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  const succeeded = payments.filter((p) => p.status === "SUCCEEDED");
  const pending = payments.filter((p) => p.status === "PENDING");
  const totalProcessed = succeeded.reduce((s, p) => s + Number(p.amount), 0);
  const pendingPayouts = pending.reduce((s, p) => s + Number(p.amount), 0);

  const successRate = payments.length === 0 ? 0 : (succeeded.length / payments.length) * 100;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-4xl font-extrabold">Payments History</div>
          <div className="mt-1 text-sm text-slate-500">
            Monitor and manage all your incoming transactions in real-time.
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-full border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
            Last 30 Days
          </div>
          <a href={`/api/v1/payments/export?businessId=${businessId}&days=30`}>
            <Button className="px-6">Download CSV</Button>
          </a>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <Card className="p-6">
          <div className="text-sm text-slate-500">Total Processed</div>
          <div className="mt-2 text-3xl font-extrabold">{money(totalProcessed, currency)}</div>
          <div className="mt-2 text-sm font-semibold text-emerald-700">
            +12.5% <span className="font-medium text-slate-500">from last month</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="text-sm text-slate-500">Pending Payouts</div>
          <div className="mt-2 text-3xl font-extrabold">{money(pendingPayouts, currency)}</div>
          <div className="mt-2 text-sm text-slate-500">Next payout: Tomorrow</div>
        </Card>

        <Card className="p-6">
          <div className="text-sm text-slate-500">Success Rate</div>
          <div className="mt-2 text-3xl font-extrabold">{successRate.toFixed(1)}%</div>
          <div className="mt-4 h-2 w-full rounded-full bg-slate-200">
            <div
              className="h-2 rounded-full bg-emerald-500"
              style={{ width: `${Math.max(0, Math.min(100, successRate))}%` }}
            />
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-slate-200/60 px-6 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-1 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-3">
              <span className="text-slate-400">🔎</span>
              <input
                className="w-full text-sm outline-none"
                placeholder="Search by transaction ID, customer, or email..."
              />
            </div>

            <div className="flex items-center gap-2">
              <div className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700">
                Filter
              </div>
              <div className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700">
                Sort
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-slate-500">
              <tr className="border-b border-slate-200/60">
                <th className="py-3">DATE &amp; TIME</th>
                <th className="py-3">CUSTOMER</th>
                <th className="py-3">METHOD</th>
                <th className="py-3">AMOUNT</th>
                <th className="py-3">STATUS</th>
                <th className="py-3 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => {
                const clientName = p.invoice?.client?.name ?? "—";
                const clientEmail = p.invoice?.client?.email ?? "—";

                const method =
                  p.provider === "STRIPE" ? "Card" : p.provider === "RAZORPAY" ? "UPI / Cards" : "Manual";

                return (
                  <tr key={p.id} className="border-b border-slate-200/40 last:border-b-0">
                    <td className="py-4">
                      <div className="font-semibold text-slate-700">{fmtDate(p.createdAt)}</div>
                      <div className="text-xs text-slate-500">
                        {p.createdAt.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </td>

                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 border border-slate-200 text-xs font-bold">
                          {clientName === "—" ? "?" : clientName.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-semibold">{clientName}</div>
                          <div className="text-xs text-slate-500">{clientEmail}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 text-slate-700">
                      <div className="font-semibold">{method}</div>
                      <div className="text-xs text-slate-500">{p.providerRef ? `Ref: ${p.providerRef}` : p.provider}</div>
                    </td>

                    <td className="py-4 font-extrabold">{money(Number(p.amount), p.currency)}</td>

                    <td className="py-4">
                      <StatusBadge status={p.status as any} />
                    </td>

                    <td className="py-4 text-right">
                      {p.invoiceId ? (
                        <Link className="text-sm font-semibold text-[#2F7DFF]" href={`/invoices/${p.invoiceId}`}>
                          View Invoice
                        </Link>
                      ) : (
                        <span className="text-sm text-slate-400">⋮</span>
                      )}
                    </td>
                  </tr>
                );
              })}

              {payments.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No payments found in the last 30 days.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <div className="mt-5 flex items-center justify-between text-sm text-slate-500">
            <div>Showing 1 to {Math.min(200, payments.length)} of {payments.length} results</div>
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

      <div className="flex items-center justify-center gap-8 text-xs text-slate-500">
        <span>PCI-DSS Compliant</span>
        <span>256-bit Encryption</span>
      </div>

      {/* Optional quick manual payment test link (remove in prod) */}
      <div className="hidden">
        <Button
          onClick={async () => {
            // Example: create a manual payment quickly in dev
            await fetch("/api/v1/payments", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                businessId,
                provider: "MANUAL",
                status: "SUCCEEDED",
                amount: 250,
                currency,
                providerRef: "MANUAL-TEST",
              }),
            });
            location.reload();
          }}
        >
          Dev: Add Manual Payment
        </Button>
      </div>
    </div>
  );
}