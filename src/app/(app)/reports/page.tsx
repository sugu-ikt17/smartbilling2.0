"use client";

import { useEffect, useState } from "react";
import { storage } from "@/lib/local-storage";
import { auth } from "@/lib/local-auth";
import type { Invoice, Client, Expense } from "@/lib/types";
import Card from "@/components/ui/Card";
import DataTable from "@/components/ui/DataTable";
import { LineChart, Line, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { useRouter } from "next/navigation";

function money(n: number, currency: string) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(n);
}

export default function ReportsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState("30");
  const [currency, setCurrency] = useState("INR");
  const [analytics, setAnalytics] = useState({
    totalRevenue: 0,
    totalExpenses: 0,
    netProfit: 0,
    avgInvoiceValue: 0,
    collectionRate: 0,
    outstandingRatio: 0,
    invoicesByStatus: [] as { name: string; value: number }[],
    topClients: [] as { name: string; revenue: number }[],
    monthlyTrend: [] as { month: string; revenue: number; expenses: number }[],
  });

  useEffect(() => {
    if (!auth.isAuthenticated()) {
      router.push("/login");
      return;
    }

    const invoices = storage.getInvoices();
    const clients = storage.getClients();
    const expenses = storage.getExpenses();
    const business = storage.getBusiness();

    // Filter by date range
    const daysAgo = parseInt(dateRange);
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysAgo);

    const filteredInvoices = daysAgo === 9999
      ? invoices
      : invoices.filter((inv) => new Date(inv.createdAt) >= cutoffDate);

    const filteredExpenses = daysAgo === 9999
      ? expenses
      : expenses.filter((exp) => new Date(exp.date) >= cutoffDate);

    // Calculate metrics
    const totalRevenue = filteredInvoices
      .filter((inv) => inv.status === "PAID")
      .reduce((sum, inv) => sum + inv.total, 0);

    const totalExpenses = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const netProfit = totalRevenue - totalExpenses;

    const avgInvoiceValue = filteredInvoices.length > 0
      ? filteredInvoices.reduce((sum, inv) => sum + inv.total, 0) / filteredInvoices.length
      : 0;

    const paidInvoices = filteredInvoices.filter((inv) => inv.status === "PAID").length;
    const collectionRate = filteredInvoices.length > 0 ? (paidInvoices / filteredInvoices.length) * 100 : 0;

    const totalInvoiced = filteredInvoices.reduce((sum, inv) => sum + inv.total, 0);
    const outstanding = filteredInvoices
      .filter((inv) => inv.status !== "PAID" && inv.status !== "CANCELLED")
      .reduce((sum, inv) => sum + inv.total, 0);
    const outstandingRatio = totalInvoiced > 0 ? (outstanding / totalInvoiced) * 100 : 0;

    // Invoices by status
    const invoicesByStatus = [
      { name: "Paid", value: filteredInvoices.filter((inv) => inv.status === "PAID").length },
      { name: "Pending", value: filteredInvoices.filter((inv) => inv.status === "PENDING").length },
      { name: "Overdue", value: filteredInvoices.filter((inv) => inv.status === "OVERDUE").length },
      { name: "Draft", value: filteredInvoices.filter((inv) => inv.status === "DRAFT").length },
    ].filter((item) => item.value > 0);

    // Top clients by revenue
    const clientRevenue: Record<string, number> = {};
    filteredInvoices
      .filter((inv) => inv.status === "PAID")
      .forEach((inv) => {
        if (!clientRevenue[inv.clientId]) clientRevenue[inv.clientId] = 0;
        clientRevenue[inv.clientId] += inv.total;
      });

    const topClients = Object.entries(clientRevenue)
      .map(([clientId, revenue]) => ({
        name: clients.find((c) => c.id === clientId)?.name || "Unknown",
        revenue,
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    // Monthly trend (last 6 months)
    const monthlyData: Record<string, { revenue: number; expenses: number }> = {};
    const monthNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthKey = `${monthNames[date.getMonth()]} ${date.getFullYear().toString().slice(2)}`;
      monthlyData[monthKey] = { revenue: 0, expenses: 0 };
    }

    filteredInvoices
      .filter((inv) => inv.status === "PAID")
      .forEach((inv) => {
        const date = new Date(inv.issueDate);
        const monthKey = `${monthNames[date.getMonth()]} ${date.getFullYear().toString().slice(2)}`;
        if (monthlyData[monthKey]) {
          monthlyData[monthKey].revenue += inv.total;
        }
      });

    filteredExpenses.forEach((exp) => {
      const date = new Date(exp.date);
      const monthKey = `${monthNames[date.getMonth()]} ${date.getFullYear().toString().slice(2)}`;
      if (monthlyData[monthKey]) {
        monthlyData[monthKey].expenses += exp.amount;
      }
    });

    const monthlyTrend = Object.entries(monthlyData).map(([month, data]) => ({
      month,
      revenue: data.revenue,
      expenses: data.expenses,
    }));

    setAnalytics({
      totalRevenue,
      totalExpenses,
      netProfit,
      avgInvoiceValue,
      collectionRate,
      outstandingRatio,
      invoicesByStatus,
      topClients,
      monthlyTrend,
    });

    setCurrency(business?.currency || "INR");
    setLoading(false);
  }, [router, dateRange]);

  const handleExport = (format: "csv" | "json") => {
    const data = {
      dateRange,
      generated: new Date().toISOString(),
      metrics: {
        totalRevenue: analytics.totalRevenue,
        totalExpenses: analytics.totalExpenses,
        netProfit: analytics.netProfit,
        avgInvoiceValue: analytics.avgInvoiceValue,
        collectionRate: analytics.collectionRate,
        outstandingRatio: analytics.outstandingRatio,
      },
      topClients: analytics.topClients,
    };

    if (format === "json") {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `report-${new Date().toISOString().split("T")[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      const csv = [
        ["Metric", "Value"],
        ["Total Revenue", analytics.totalRevenue],
        ["Total Expenses", analytics.totalExpenses],
        ["Net Profit", analytics.netProfit],
        ["Avg Invoice Value", analytics.avgInvoiceValue],
        ["Collection Rate", `${analytics.collectionRate.toFixed(1)}%`],
        ["Outstanding Ratio", `${analytics.outstandingRatio.toFixed(1)}%`],
      ]
        .map((row) => row.join(","))
        .join("\n");

      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `report-${new Date().toISOString().split("T")[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  const STATUS_COLORS: Record<string, string> = {
    Paid: "#10b981",
    Pending: "#f59e0b",
    Overdue: "#ef4444",
    Draft: "#6b7280",
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-slate-500">Reports / Overview</div>
          <div className="text-3xl font-extrabold">Reports & Analytics</div>
        </div>
        <div className="flex gap-2">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg font-semibold focus:outline-none focus:ring-2 focus:ring-[#2F7DFF]"
          >
            <option value="7">Last 7 Days</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 90 Days</option>
            <option value="365">Last Year</option>
            <option value="9999">All Time</option>
          </select>
          <button
            onClick={() => handleExport("csv")}
            className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-all duration-200 hover:shadow-lg hover:scale-105"
          >
            📥 CSV
          </button>
          <button
            onClick={() => handleExport("json")}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all duration-200 hover:shadow-lg hover:scale-105"
          >
            📥 JSON
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <Card className="p-6 hover:shadow-lg transition-shadow duration-300">
          <div className="text-sm text-slate-500 font-semibold">Total Revenue</div>
          <div className="text-3xl font-extrabold mt-2 bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
            {money(analytics.totalRevenue, currency)}
          </div>
        </Card>
        <Card className="p-6 hover:shadow-lg transition-shadow duration-300">
          <div className="text-sm text-slate-500 font-semibold">Total Expenses</div>
          <div className="text-3xl font-extrabold mt-2 text-red-600">
            {money(analytics.totalExpenses, currency)}
          </div>
        </Card>
        <Card className="p-6 hover:shadow-lg transition-shadow duration-300">
          <div className="text-sm text-slate-500 font-semibold">Net Profit</div>
          <div className={`text-3xl font-extrabold mt-2 ${analytics.netProfit >= 0 ? "text-green-600" : "text-red-600"}`}>
            {money(analytics.netProfit, currency)}
          </div>
        </Card>
        <Card className="p-6 hover:shadow-lg transition-shadow duration-300">
          <div className="text-sm text-slate-500 font-semibold">Avg Invoice Value</div>
          <div className="text-2xl font-extrabold mt-2">{money(analytics.avgInvoiceValue, currency)}</div>
        </Card>
        <Card className="p-6 hover:shadow-lg transition-shadow duration-300">
          <div className="text-sm text-slate-500 font-semibold">Collection Rate</div>
          <div className="text-2xl font-extrabold mt-2 text-blue-600">{analytics.collectionRate.toFixed(1)}%</div>
        </Card>
        <Card className="p-6 hover:shadow-lg transition-shadow duration-300">
          <div className="text-sm text-slate-500 font-semibold">Outstanding Ratio</div>
          <div className="text-2xl font-extrabold mt-2 text-orange-600">{analytics.outstandingRatio.toFixed(1)}%</div>
        </Card>
      </div>

      {/* Monthly Trend */}
      <Card className="p-6">
        <div className="text-lg font-bold mb-4">Revenue vs Expenses Trend</div>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={analytics.monthlyTrend}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="month" stroke="#64748b" />
            <YAxis stroke="#64748b" />
            <Tooltip
              formatter={(value: number) => money(value, currency)}
              contentStyle={{ backgroundColor: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px" }}
            />
            <Legend />
            <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} name="Revenue" />
            <Line type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={3} name="Expenses" />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* Charts Grid */}
      <div className="grid gap-5 xl:grid-cols-2">
        {/* Invoice Status Distribution */}
        {analytics.invoicesByStatus.length > 0 && (
          <Card className="p-6">
            <div className="text-lg font-bold mb-4">Invoice Status Distribution</div>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analytics.invoicesByStatus}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {analytics.invoicesByStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.name] || "#999"} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        )}

        {/* Top Clients */}
        {analytics.topClients.length > 0 && (
          <Card className="p-6">
            <div className="text-lg font-bold mb-4">Top Clients by Revenue</div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.topClients}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip
                  formatter={(value: number) => money(value, currency)}
                  contentStyle={{ backgroundColor: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px" }}
                />
                <Bar dataKey="revenue" fill="#2F7DFF" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        )}
      </div>

      {/* Details Table */}
      <DataTable title="Top Clients Details">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-slate-500">
              <tr className="border-b border-slate-200/60">
                <th className="py-3">RANK</th>
                <th className="py-3">CLIENT NAME</th>
                <th className="py-3 text-right">TOTAL REVENUE</th>
              </tr>
            </thead>
            <tbody>
              {analytics.topClients.map((client, index) => (
                <tr
                  key={index}
                  className="border-b border-slate-200/40 last:border-b-0 hover:bg-slate-50 transition-colors duration-150"
                >
                  <td className="py-4 font-bold text-[#2F7DFF]">#{index + 1}</td>
                  <td className="py-4 font-semibold">{client.name}</td>
                  <td className="py-4 text-right font-semibold text-green-600">{money(client.revenue, currency)}</td>
                </tr>
              ))}
              {analytics.topClients.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-10 text-center text-slate-500">
                    No revenue data available for the selected period.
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