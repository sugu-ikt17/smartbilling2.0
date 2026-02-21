"use client";

import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api-client";
import { storage } from "@/lib/local-storage";
import { auth } from "@/lib/local-auth";
import type { Invoice, Client } from "@/lib/types";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import Link from "next/link";
import { useRouter } from "next/navigation";

// Helper formatting functions
const money = (amount: number, currency: string) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
  }).format(amount);
};

const fmtDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString();
};

const USE_API = process.env.NEXT_PUBLIC_USE_API === 'true';

export default function InvoicesPage() {
  const router = useRouter();
  const [invoices, setInvoices] = useState<(Invoice & { client: Client })[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({
    outstanding: 0,
    paidThisMonth: 0,
    overdue: 0,
    currency: "INR",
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

        let allInvoices: Invoice[];
        let allClients: Client[];
        let business: any;

        if (USE_API) {
          // Fetch from API
          [allInvoices, allClients, business] = await Promise.all([
            apiClient.getInvoices(),
            apiClient.getClients(),
            apiClient.getBusiness()
          ]);
        } else {
          // Fetch from localStorage
          allInvoices = storage.getInvoices();
          allClients = storage.getClients();
          business = storage.getBusiness();
        }

        // Join invoices with clients
        const invoicesWithClients = allInvoices.map((invoice) => ({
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

        // Calculate stats
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        const outstanding = allInvoices
          .filter((inv) => inv.status === "PENDING" || inv.status === "OVERDUE")
          .reduce((sum, inv) => sum + inv.total, 0);

        const paidThisMonth = allInvoices
          .filter(
            (inv) =>
              inv.status === "PAID" && new Date(inv.issueDate) >= startOfMonth
          )
          .reduce((sum, inv) => sum + inv.total, 0);

        const overdue = allInvoices
          .filter(
            (inv) =>
              inv.status === "OVERDUE" ||
              (inv.status === "PENDING" && new Date(inv.dueDate) < now)
          )
          .reduce((sum, inv) => sum + inv.total, 0);

        setStats({
          outstanding,
          paidThisMonth,
          overdue,
          currency: business?.currency || "INR",
        });

        setInvoices(invoicesWithClients);
      } catch (err) {
        console.error('Failed to load invoices:', err);
        setError(err instanceof Error ? err.message : 'Failed to load data');

        // Fallback to localStorage on API error
        if (USE_API) {
          const allInvoices = storage.getInvoices();
          const allClients = storage.getClients();
          const business = storage.getBusiness();

          const invoicesWithClients = allInvoices.map((invoice) => ({
            ...invoice,
            client: allClients.find((c) => c.id === invoice.clientId) || {
              id: "", businessId: "", name: "Unknown", email: "",
              createdAt: "", updatedAt: "",
            },
          }));
          setInvoices(invoicesWithClients);
        }
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
          <p className="mt-2 text-sm text-slate-500">Loading invoices...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center max-w-md">
          <div className="mb-4 text-amber-500">
            <svg className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-slate-900">API Error</h3>
          <p className="mt-1 text-sm text-slate-500">{error}</p>
          <p className="mt-2  text-xs text-amber-600">
            {USE_API ? 'Showing cached data from localStorage' : ''}
          </p>
        </div>
      </div>
    );
  }

  const now = new Date();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-3xl font-extrabold">Invoices Management</div>
          <div className="mt-1 text-sm text-slate-500">
            Review and manage your business transactions
          </div>
        </div>
        <Link href="/invoices/new">
          <Button className="px-6">+ Create Invoice</Button>
        </Link>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <Card className="p-5">
          <div className="text-sm text-slate-500">Total Outstanding</div>
          <div className="mt-2 text-3xl font-extrabold">
            {money(stats.outstanding, stats.currency)}
          </div>
          <div className="mt-2 text-sm font-semibold text-emerald-700">
            +12% <span className="font-medium text-slate-500">from last month</span>
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-sm text-slate-500">Paid This Month</div>
          <div className="mt-2 text-3xl font-extrabold">
            {money(stats.paidThisMonth, stats.currency)}
          </div>
          <div className="mt-2 text-sm font-semibold text-emerald-700">
            +5% <span className="font-medium text-slate-500">from last month</span>
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-sm text-slate-500">Overdue</div>
          <div className="mt-2 text-3xl font-extrabold">
            {money(stats.overdue, stats.currency)}
          </div>
          <div className="mt-2 text-sm font-semibold text-red-700">
            -2% <span className="font-medium text-slate-500">from last month</span>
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
                placeholder="Search invoices, clients..."
              />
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
                  inv.status === "PENDING" && new Date(inv.dueDate) < now
                    ? "OVERDUE"
                    : inv.status;

                return (
                  <tr
                    key={inv.id}
                    className="border-b border-slate-200/40 last:border-b-0"
                  >
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 border border-slate-200 text-xs font-bold">
                          {inv.client.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-semibold">{inv.client.name}</div>
                          <div className="text-xs text-slate-500">
                            {inv.client.email ?? "—"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 font-semibold text-slate-700">
                      #{inv.number}
                    </td>
                    <td className="py-4 text-slate-600">
                      {fmtDate(inv.issueDate)}
                    </td>
                    <td className="py-4 font-extrabold">
                      {money(Number(inv.total), inv.currency)}
                    </td>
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
                    </td>
                  </tr>
                );
              })}

              {invoices.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No invoices yet. Click "Create Invoice".
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <div className="mt-5 flex items-center justify-between text-sm text-slate-500">
            <div>Showing 1 to {invoices.length} results</div>
            <div className="flex items-center gap-2">
              <div className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white">
                ‹
              </div>
              <div className="grid h-10 w-10 place-items-center rounded-full bg-[#2F7DFF] text-white font-semibold">
                1
              </div>
              <div className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white">
                ›
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}