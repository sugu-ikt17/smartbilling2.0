import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentBusinessIdByEmail } from "@/lib/current-business";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { fmtDate, money } from "@/lib/format";
import ExpensesToolbar from "./ui";

const DEFAULT_MONTHLY_BUDGET = 18000; // UI-only default (you can make this a Business setting later)

export default async function ExpensesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; status?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.email) redirect("/login");

  const businessId = await getCurrentBusinessIdByEmail(session.user.email);
  if (!businessId) redirect("/signup");

  const sp = await searchParams;
  const category = sp.category ?? "ALL";
  const status = sp.status ?? "ALL";

  const biz = await prisma.business.findUnique({
    where: { id: businessId },
    select: { currency: true },
  });
  const currency = biz?.currency ?? "USD";

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [monthlyAgg, pendingAgg, expenses] = await Promise.all([
    prisma.expense.aggregate({
      where: { businessId, expenseDate: { gte: startOfMonth } },
      _sum: { amount: true },
    }),
    prisma.expense.aggregate({
      where: {
        businessId,
        ...(category !== "ALL" ? { category } : {}),
        status: { in: ["PENDING", "OVERDUE"] },
      },
      _sum: { amount: true },
    }),
    prisma.expense.findMany({
      where: {
        businessId,
        ...(category !== "ALL" ? { category } : {}),
        ...(status !== "ALL" ? { status: status as any } : {}),
      },
      orderBy: { expenseDate: "desc" },
      take: 120,
    }),
  ]);

  const monthlySpend = Number(monthlyAgg._sum.amount ?? 0);
  const pendingTotal = Number(pendingAgg._sum.amount ?? 0);
  const remainingBudget = Math.max(0, DEFAULT_MONTHLY_BUDGET - monthlySpend);

  // simple prediction (UI-friendly): project to month end based on days elapsed
  const day = Math.max(1, now.getDate());
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const projected = (monthlySpend / day) * daysInMonth;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-3xl font-extrabold">Expenses</div>
          <div className="mt-1 text-sm text-slate-500">Track spending, upload bills, and stay on budget.</div>
        </div>

        {/* Right header actions are in client toolbar for modal */}
        <ExpensesToolbar businessId={businessId} />
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <Card className="p-6">
          <div className="text-sm text-slate-500">Total Monthly Spend</div>
          <div className="mt-2 text-3xl font-extrabold">{money(monthlySpend, currency)}</div>
          <div className="mt-2 text-sm font-semibold text-emerald-700">
            +12.5% <span className="font-medium text-slate-500">from last month</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="text-sm text-slate-500">Pending Expenses</div>
          <div className="mt-2 text-3xl font-extrabold">{money(pendingTotal, currency)}</div>
          <div className="mt-2 text-sm font-semibold text-red-700">
            -3.2% <span className="font-medium text-slate-500">vs average</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="text-sm text-slate-500">Remaining Budget</div>
          <div className="mt-2 text-3xl font-extrabold">{money(remainingBudget, currency)}</div>
          <div className="mt-2 text-sm text-slate-500">Next refill in 8 days</div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-slate-200/60 px-6 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-1 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-3">
              <span className="text-slate-400">🔎</span>
              <input className="w-full text-sm outline-none" placeholder="Search expenses..." />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`/expenses?category=ALL&status=${status}`}
                className={`rounded-full border px-4 py-2 text-sm ${
                  category === "ALL" ? "border-[#2F7DFF] bg-[#EAF2FF] text-[#2F7DFF] font-semibold" : "border-slate-200 bg-white text-slate-700"
                }`}
              >
                All Categories ▾
              </a>

              {["Marketing", "Utilities", "Software"].map((c) => (
                <a
                  key={c}
                  href={`/expenses?category=${encodeURIComponent(c)}&status=${status}`}
                  className={`rounded-full border px-4 py-2 text-sm ${
                    category === c ? "border-[#2F7DFF] bg-[#EAF2FF] text-[#2F7DFF] font-semibold" : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  {c} {category === c ? "×" : ""}
                </a>
              ))}

              <a
                href={`/expenses?category=${category}&status=ALL`}
                className={`rounded-full border px-4 py-2 text-sm ${
                  status === "ALL" ? "border-[#2F7DFF] bg-[#EAF2FF] text-[#2F7DFF] font-semibold" : "border-slate-200 bg-white text-slate-700"
                }`}
              >
                All Status ▾
              </a>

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
                <th className="py-3">DATE</th>
                <th className="py-3">VENDOR</th>
                <th className="py-3">CATEGORY</th>
                <th className="py-3">AMOUNT</th>
                <th className="py-3">STATUS</th>
                <th className="py-3 text-right">ACTION</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((e) => (
                <tr key={e.id} className="border-b border-slate-200/40 last:border-b-0">
                  <td className="py-4 text-slate-600">{fmtDate(e.expenseDate)}</td>
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 border border-slate-200 text-xs font-bold">
                        {e.vendor.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="font-semibold">{e.vendor}</div>
                    </div>
                  </td>
                  <td className="py-4">
                    <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
                      {e.category}
                    </span>
                  </td>
                  <td className={`py-4 font-extrabold ${e.status === "OVERDUE" ? "text-red-600" : "text-slate-900"}`}>
                    {money(Number(e.amount), e.currency)}
                  </td>
                  <td className="py-4">
                    <StatusBadge status={e.status as any} />
                  </td>
                  <td className="py-4 text-right text-slate-400">
                    {e.receiptUrl ? (
                      <a className="text-sm font-semibold text-[#2F7DFF]" href={e.receiptUrl} target="_blank">
                        Receipt
                      </a>
                    ) : (
                      "⋮"
                    )}
                  </td>
                </tr>
              ))}

              {expenses.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No expenses found. Click “Upload Bill” to add one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <div className="mt-5 flex items-center justify-between text-sm text-slate-500">
            <div>Showing 1 to {Math.min(120, expenses.length)} of {expenses.length} expenses</div>
            <div className="flex items-center gap-2">
              <div className="rounded-full border border-slate-200 bg-white px-4 py-2">Previous</div>
              <div className="grid h-10 w-10 place-items-center rounded-full bg-[#2F7DFF] text-white font-semibold">1</div>
              <div className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white">2</div>
              <div className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white">3</div>
              <div className="rounded-full border border-slate-200 bg-white px-4 py-2">Next</div>
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-6 bg-[#F6FAFF] border border-slate-200/60">
        <div className="flex items-start gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-full bg-[#EAF2FF] text-[#2F7DFF] font-extrabold">
            i
          </div>
          <div>
            <div className="text-sm font-extrabold text-[#2F7DFF]">Expense Prediction</div>
            <div className="mt-1 text-sm text-slate-600">
              Based on your current spending habits, your total expenses for this month are projected to reach{" "}
              <span className="font-extrabold">{money(projected, currency)}</span>. You have{" "}
              <span className="font-extrabold">{money(remainingBudget, currency)}</span> of budget remaining.
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}