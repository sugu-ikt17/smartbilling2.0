"use client";

import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api-client";
import { storage } from "@/lib/local-storage";
import type { Invoice, Client } from "@/lib/types";
import DataTable from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/Badge";
import { useRouter } from "next/navigation";

// Helper for formatting currency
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

export default function PaymentsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [payments, setPayments] = useState<(Invoice & { clientName: string })[]>([]);
  const [currency, setCurrency] = useState("INR");

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);

        let allInvoices: Invoice[] = [];
        let allClients: Client[] = [];
        let business: any = null;

        if (USE_API) {
          try {
            const [invoicesData, clientsData, businessData] = await Promise.all([
              apiClient.getInvoices(),
              apiClient.getClients(),
              apiClient.getBusiness(),
            ]);
            allInvoices = invoicesData;
            allClients = clientsData;
            business = businessData;
          } catch (e) {
            console.error("API Fetch failed", e);
            // Verify if we should fallback or throw. For now, let's throw to show error or empty.
            // But actually, for hybrid reliability, we might want to fail gracefully.
            // usage: throw e; 
            // deciding to safe fail to empty list if API fails
          }
        } else {
          allInvoices = storage.getInvoices();
          allClients = storage.getClients();
          business = storage.getBusiness();
        }

        if (business?.currency) {
          setCurrency(business.currency);
        }

        // Filter for PAID invoices only
        const paidInvoices = allInvoices
          .filter(inv => inv.status === "PAID")
          .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()) // Most recent first
          .map(inv => ({
            ...inv,
            clientName: allClients.find(c => c.id === inv.clientId)?.name || "Unknown Client"
          }));

        setPayments(paidInvoices);

      } catch (err) {
        console.error("Failed to load payments", err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-3xl font-extrabold text-slate-900">Payments History</div>
          <div className="mt-1 text-sm text-slate-500">
            Records of all collected payments (Paid Invoices).
          </div>
        </div>
      </div>

      <DataTable
        title="Recent Transactions"
        subtitle={`${payments.length} records found`}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50/50">
              <tr className="border-b border-slate-200">
                <th className="py-3 px-4">Payment Date</th>
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Invoice Ref</th>
                <th className="py-3 px-4">Method</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-4 font-medium text-slate-700">
                    {fmtDate(payment.updatedAt)}
                  </td>
                  <td className="py-4 px-4 font-medium text-slate-900">
                    {payment.clientName}
                  </td>
                  <td className="py-4 px-4 text-slate-500">
                    #{payment.number}
                  </td>
                  <td className="py-4 px-4 text-slate-500">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                      Standard
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <StatusBadge status="PAID" />
                  </td>
                  <td className="py-4 px-4 text-right font-bold text-emerald-600">
                    +{money(payment.total, currency)}
                  </td>
                </tr>
              ))}
              {payments.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="text-lg font-semibold">No payments found</div>
                      <p className="max-w-xs mx-auto">Mark an invoice as "PAID" to see it appear here.</p>
                    </div>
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