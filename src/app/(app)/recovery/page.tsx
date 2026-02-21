"use client";

import { useEffect, useState } from "react";
import { storage } from "@/lib/local-storage";
import { auth } from "@/lib/local-auth";
import type { Invoice, Client, PaymentReminder } from "@/lib/types";
import Card from "@/components/ui/Card";
import DataTable from "@/components/ui/DataTable";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useRouter } from "next/navigation";

function money(n: number, currency: string) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(n);
}

interface OverdueInvoice extends Invoice {
  client: Client;
  daysOverdue: number;
  agingBucket: string;
}

export default function RecoveryPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [overdueInvoices, setOverdueInvoices] = useState<OverdueInvoice[]>([]);
  const [reminders, setReminders] = useState<PaymentReminder[]>([]);
  const [currency, setCurrency] = useState("INR");
  const [filter, setFilter] = useState<string>("all");

  const loadData = () => {
    if (!auth.isAuthenticated()) {
      router.push("/login");
      return;
    }

    const allInvoices = storage.getOverdueInvoices();
    const allClients = storage.getClients();
    const allReminders = storage.getReminders();
    const business = storage.getBusiness();

    const now = new Date().getTime();
    const overdueWithClients = allInvoices.map((invoice) => {
      const dueDate = new Date(invoice.dueDate).getTime();
      const daysOverdue = Math.floor((now - dueDate) / (24 * 3600 * 1000));

      let agingBucket = "0-30 days";
      if (daysOverdue > 60) agingBucket = "60+ days";
      else if (daysOverdue > 30) agingBucket = "30-60 days";

      return {
        ...invoice,
        client: allClients.find((c) => c.id === invoice.clientId) || {
          id: "",
          businessId: "",
          name: "Unknown",
          email: "",
          createdAt: "",
          updatedAt: "",
        },
        daysOverdue,
        agingBucket,
      };
    });

    setOverdueInvoices(overdueWithClients);
    setReminders(allReminders);
    setCurrency(business?.currency || "INR");
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [router]);

  const handleSendReminder = (invoiceId: string) => {
    const newReminder: PaymentReminder = {
      id: `reminder-${Date.now()}`,
      invoiceId,
      reminderDate: new Date().toISOString(),
      status: "SENT",
      sentAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    storage.createReminder(newReminder);
    alert("Reminder sent successfully!");
    loadData();
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  const filteredInvoices = overdueInvoices.filter((inv) =>
    filter === "all" || inv.agingBucket === filter
  );

  const bucket030 = overdueInvoices.filter((inv) => inv.agingBucket === "0-30 days");
  const bucket3060 = overdueInvoices.filter((inv) => inv.agingBucket === "30-60 days");
  const bucket60plus = overdueInvoices.filter((inv) => inv.agingBucket === "60+ days");

  const agingData = [
    {
      bucket: "0-30 days",
      amount: bucket030.reduce((sum, inv) => sum + inv.total, 0),
      count: bucket030.length,
    },
    {
      bucket: "30-60 days",
      amount: bucket3060.reduce((sum, inv) => sum + inv.total, 0),
      count: bucket3060.length,
    },
    {
      bucket: "60+ days",
      amount: bucket60plus.reduce((sum, inv) => sum + inv.total, 0),
      count: bucket60plus.length,
    },
  ];

  const totalOverdue = overdueInvoices.reduce((sum, inv) => sum + inv.total, 0);

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-3xl font-extrabold">Smart Payment Recovery</div>
          <div className="mt-1 text-sm text-slate-500">Automated reminders and payment aging to reduce overdue invoices.</div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-5 md:grid-cols-4">
        <Card className="p-6 hover:shadow-lg transition-shadow duration-300">
          <div className="text-sm text-slate-500 font-semibold">Total Overdue</div>
          <div className="text-3xl font-extrabold mt-2 bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent">
            {money(totalOverdue, currency)}
          </div>
          <div className="text-xs text-slate-500 mt-1">{overdueInvoices.length} invoices</div>
        </Card>
        <Card className="p-6 hover:shadow-lg transition-shadow duration-300">
          <div className="text-sm text-slate-500 font-semibold">0-30 Days</div>
          <div className="text-3xl font-extrabold mt-2 text-orange-600">
            {money(agingData[0].amount, currency)}
          </div>
          <div className="text-xs text-slate-500 mt-1">{agingData[0].count} invoices</div>
        </Card>
        <Card className="p-6 hover:shadow-lg transition-shadow duration-300">
          <div className="text-sm text-slate-500 font-semibold">30-60 Days</div>
          <div className="text-3xl font-extrabold mt-2 text-red-600">
            {money(agingData[1].amount, currency)}
          </div>
          <div className="text-xs text-slate-500 mt-1">{agingData[1].count} invoices</div>
        </Card>
        <Card className="p-6 hover:shadow-lg transition-shadow duration-300">
          <div className="text-sm text-slate-500 font-semibold">60+ Days</div>
          <div className="text-3xl font-extrabold mt-2 text-red-800">
            {money(agingData[2].amount, currency)}
          </div>
          <div className="text-xs text-slate-500 mt-1">{agingData[2].count} invoices</div>
        </Card>
      </div>

      {/* Aging Chart */}
      <Card className="p-6">
        <div className="text-lg font-bold mb-4">Payment Aging Analysis</div>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={agingData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="bucket" stroke="#64748b" />
            <YAxis stroke="#64748b" />
            <Tooltip
              formatter={(value: number) => money(value, currency)}
              contentStyle={{ backgroundColor: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px" }}
            />
            <Bar dataKey="amount" fill="#ef4444" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Filter Buttons */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setFilter("all")}
          className={`px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${filter === "all"
            ? "bg-[#2F7DFF] text-white shadow-lg"
            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
        >
          All ({overdueInvoices.length})
        </button>
        <button
          onClick={() => setFilter("0-30 days")}
          className={`px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${filter === "0-30 days"
            ? "bg-orange-600 text-white shadow-lg"
            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
        >
          0-30 Days ({bucket030.length})
        </button>
        <button
          onClick={() => setFilter("30-60 days")}
          className={`px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${filter === "30-60 days"
            ? "bg-red-600 text-white shadow-lg"
            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
        >
          30-60 Days ({bucket3060.length})
        </button>
        <button
          onClick={() => setFilter("60+ days")}
          className={`px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${filter === "60+ days"
            ? "bg-red-800 text-white shadow-lg"
            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
        >
          60+ Days ({bucket60plus.length})
        </button>
      </div>

      {/* Overdue Invoices Table */}
      <DataTable title="Overdue Invoices">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-slate-500">
              <tr className="border-b border-slate-200/60">
                <th className="py-3">INVOICE #</th>
                <th className="py-3">CLIENT</th>
                <th className="py-3">AMOUNT</th>
                <th className="py-3">DUE DATE</th>
                <th className="py-3">DAYS OVERDUE</th>
                <th className="py-3">AGING</th>
                <th className="py-3 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.map((inv) => {
                const reminderCount = reminders.filter((r) => r.invoiceId === inv.id).length;
                return (
                  <tr
                    key={inv.id}
                    className="border-b border-slate-200/40 last:border-b-0 hover:bg-slate-50 transition-colors duration-150"
                  >
                    <td className="py-4 font-semibold">#{inv.number}</td>
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 border border-slate-200 text-xs font-bold">
                          {inv.client.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="font-semibold">{inv.client.name}</div>
                      </div>
                    </td>
                    <td className="py-4 font-semibold text-red-600">{money(inv.total, inv.currency)}</td>
                    <td className="py-4 text-slate-600">{new Date(inv.dueDate).toLocaleDateString()}</td>
                    <td className="py-4 font-bold text-red-600">{inv.daysOverdue} days</td>
                    <td className="py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${inv.agingBucket === "0-30 days"
                          ? "bg-orange-100 text-orange-700"
                          : inv.agingBucket === "30-60 days"
                            ? "bg-red-100 text-red-700"
                            : "bg-red-200 text-red-900"
                          }`}
                      >
                        {inv.agingBucket}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      <button
                        onClick={() => handleSendReminder(inv.id)}
                        className="px-3 py-1 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 transition-all hover:shadow-md"
                      >
                        🔔 Send Reminder {reminderCount > 0 && `(${reminderCount})`}
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredInvoices.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500">
                    {filter === "all" ? "No overdue invoices! 🎉" : `No invoices in ${filter} bucket.`}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </DataTable>

      <style jsx global>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-in-out;
        }
      `}</style>
    </div>
  );
}