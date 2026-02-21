"use client";

import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api-client";
import { storage } from "@/lib/local-storage";
import { auth } from "@/lib/local-auth";
import type { Invoice, Client } from "@/lib/types";
import StatCard from "@/components/app/StatCard";
import RevenueLine from "@/components/charts/RevenueLine";
import InflowOutflowBars from "@/components/charts/InflowOutflowBars";
import DataTable from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/Badge";
import { useRouter } from "next/navigation";

function money(n: number, currency: string) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(n);
}

const USE_API = process.env.NEXT_PUBLIC_USE_API === 'true';

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recent, setRecent] = useState<(Invoice & { client: Client })[]>([]);
  const [stats, setStats] = useState({
    paidTotal: 0,
    pendingTotal: 0,
    overdueTotal: 0,
    expenseTotal: 0,
    currency: "INR",
    pendingCount: 0,
    overdueCount: 0,
  });

  useEffect(() => {
    // Check authentication
    if (!auth.isAuthenticated()) {
      router.push("/login");
      return;
    }

    async function loadData() {
      try {
        setLoading(true);
        setError(null);

        let allInvoices: Invoice[] = [];
        let allClients: Client[] = [];
        let business: any = null;
        let allExpenses: any[] = [];

        if (USE_API) {
          // Fetch from API
          try {
            const [invoicesData, clientsData, businessData, expensesData] = await Promise.all([
              apiClient.getInvoices(),
              apiClient.getClients(),
              apiClient.getBusiness(),
              apiClient.getExpenses()
            ]);
            allInvoices = invoicesData;
            allClients = clientsData;
            business = businessData;
            allExpenses = expensesData;
          } catch (e) {
            console.error("API Fetch failed", e);
            throw e;
          }
        } else {
          // Fetch from localStorage
          allInvoices = storage.getInvoices();
          allClients = storage.getClients();
          business = storage.getBusiness();
          allExpenses = storage.getExpenses();
        }

        const currency = business?.currency || "INR";

        // Calculate stats
        const paidTotal = allInvoices
          .filter((inv) => inv.status === "PAID")
          .reduce((sum, inv) => sum + inv.total, 0);

        const pendingTotal = allInvoices
          .filter((inv) => inv.status === "PENDING")
          .reduce((sum, inv) => sum + inv.total, 0);

        const overdueTotal = allInvoices
          .filter((inv) => inv.status === "OVERDUE")
          .reduce((sum, inv) => sum + inv.total, 0);

        const expenseTotal = allExpenses.reduce((sum, exp) => sum + exp.amount, 0);

        // Calculate counts
        const pendingCount = allInvoices.filter((inv) => inv.status === "PENDING").length;
        const overdueCount = allInvoices.filter((inv) => inv.status === "OVERDUE").length;

        // Join recent invoices with clients
        const recentInvoices = allInvoices
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 8)
          .map((invoice) => ({
            ...invoice,
            client: allClients.find((c) => c.id === invoice.clientId) || {
              id: "",
              businessId: "",
              name: "Unknown",
              email: "",
              createdAt: "",
              updatedAt: "",
            },
          }));

        setStats({
          paidTotal,
          pendingTotal,
          overdueTotal,
          expenseTotal,
          currency,
          pendingCount,
          overdueCount,
        });

        setRecent(recentInvoices);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
        setError(err instanceof Error ? err.message : 'Failed to load data');

        // Fallback for API mode failure to show something from local storage if available
        if (USE_API) {
          const allInvoices = storage.getInvoices();
          const allClients = storage.getClients();
          // ... minimal fallback logic or just leave error state
        }
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [router]);

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  // Demo chart data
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
          value={money(stats.paidTotal, stats.currency)}
          subtitle={<span><span className="text-slate-500 font-medium">Collected to date</span></span>}
          tone="green"
        />
        <StatCard
          title="Pending"
          value={money(stats.pendingTotal, stats.currency)}
          subtitle={<span>{stats.pendingCount} invoices pending</span>}
          tone="orange"
        />
        <StatCard
          title="Overdue"
          value={money(stats.overdueTotal, stats.currency)}
          subtitle={
            stats.overdueCount > 0 ? (
              <span className="uppercase font-bold text-red-600">Critical Attention</span>
            ) : (
              <span className="text-emerald-600 font-medium">All clear</span>
            )
          }
          tone={stats.overdueCount > 0 ? "red" : "neutral"}
        />
        <StatCard
          title="Expenses"
          value={money(stats.expenseTotal, stats.currency)}
          subtitle={<span><span className="text-slate-500 font-medium">Total expenses</span></span>}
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
                  <td className="py-4 text-slate-600">{new Date(inv.issueDate).toDateString()}</td>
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