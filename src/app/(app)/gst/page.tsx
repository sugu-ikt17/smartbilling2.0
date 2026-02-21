"use client";

import { useEffect, useState } from "react";
import { storage } from "@/lib/local-storage";
import { auth } from "@/lib/local-auth";
import Card from "@/components/ui/Card";
import DataTable from "@/components/ui/DataTable";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { useRouter } from "next/navigation";

function money(n: number, currency: string) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(n);
}

export default function GstVatPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [currency, setCurrency] = useState("INR");
  const [gstSummary, setGstSummary] = useState({
    taxCollected: 0,
    taxPending: 0,
    inputTaxCredit: 0,
    taxPayable: 0,
  });
  const [business, setBusiness] = useState<any>(null);

  useEffect(() => {
    if (!auth.isAuthenticated()) {
      router.push("/login");
      return;
    }

    const businessData = storage.getBusiness();
    const summary = storage.getGSTSummary();

    setBusiness(businessData);
    setCurrency(businessData?.currency || "INR");
    setGstSummary(summary);
    setLoading(false);
  }, [router]);

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  // Generate quarterly data (demo)
  const quarterlyData = [
    {
      quarter: "Q1 2026",
      collected: gstSummary.taxCollected * 0.3,
      pending: gstSummary.taxPending * 0.2,
    },
    {
      quarter: "Q2 2026",
      collected: gstSummary.taxCollected * 0.25,
      pending: gstSummary.taxPending * 0.3,
    },
    {
      quarter: "Q3 2026",
      collected: gstSummary.taxCollected * 0.25,
      pending: gstSummary.taxPending * 0.25,
    },
    {
      quarter: "Q4 2026",
      collected: gstSummary.taxCollected * 0.2,
      pending: gstSummary.taxPending * 0.25,
    },
  ];

  const handleExportCSV = () => {
    const csvContent = [
      ["Metric", "Amount"],
      ["Tax Collected", gstSummary.taxCollected],
      ["Tax Pending", gstSummary.taxPending],
      ["Input Tax Credit", gstSummary.inputTaxCredit],
      ["Tax Payable", gstSummary.taxPayable],
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gst-summary-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-3xl font-extrabold">GST / VAT Compliance</div>
          <div className="mt-1 text-sm text-slate-500">Tax calculation, summaries, and downloadable reports.</div>
          {business?.gstVatNumber && (
            <div className="mt-2 text-sm font-semibold text-slate-700">
              GST Number: <span className="text-[#2F7DFF]">{business.gstVatNumber}</span>
            </div>
          )}
        </div>
        <button
          onClick={handleExportCSV}
          className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-all duration-200 hover:shadow-lg hover:scale-105"
        >
          📥 Export Summary
        </button>
      </div>

      {/* Tax Summary Cards */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <Card className="p-6 hover:shadow-lg transition-shadow duration-300">
          <div className="text-sm text-slate-500 font-semibold">Tax Collected</div>
          <div className="text-3xl font-extrabold mt-2 bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
            {money(gstSummary.taxCollected, currency)}
          </div>
          <div className="text-xs text-slate-500 mt-1">From paid invoices</div>
        </Card>
        <Card className="p-6 hover:shadow-lg transition-shadow duration-300">
          <div className="text-sm text-slate-500 font-semibold">Tax Pending</div>
          <div className="text-3xl font-extrabold mt-2 text-orange-600">
            {money(gstSummary.taxPending, currency)}
          </div>
          <div className="text-xs text-slate-500 mt-1">From unpaid invoices</div>
        </Card>
        <Card className="p-6 hover:shadow-lg transition-shadow duration-300">
          <div className="text-sm text-slate-500 font-semibold">Input Tax Credit</div>
          <div className="text-3xl font-extrabold mt-2 text-blue-600">
            {money(gstSummary.inputTaxCredit, currency)}
          </div>
          <div className="text-xs text-slate-500 mt-1">From expenses (18% GST)</div>
        </Card>
        <Card className="p-6 hover:shadow-lg transition-shadow duration-300">
          <div className="text-sm text-slate-500 font-semibold">Tax Payable</div>
          <div className="text-3xl font-extrabold mt-2 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            {money(Math.max(0, gstSummary.taxPayable), currency)}
          </div>
          <div className="text-xs text-slate-500 mt-1">Net amount to pay</div>
        </Card>
      </div>

      {/* Quarterly GST Chart */}
      <Card className="p-6">
        <div className="text-lg font-bold mb-4">Quarterly Tax Breakdown</div>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={quarterlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="quarter" stroke="#64748b" />
            <YAxis stroke="#64748b" />
            <Tooltip
              formatter={(value: number) => money(value, currency)}
              contentStyle={{ backgroundColor: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px" }}
            />
            <Legend />
            <Bar dataKey="collected" fill="#10b981" name="Tax Collected" radius={[8, 8, 0, 0]} />
            <Bar dataKey="pending" fill="#f59e0b" name="Tax Pending" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Tax Breakdown Table */}
      <DataTable title="Tax Summary Details">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-slate-500">
              <tr className="border-b border-slate-200/60">
                <th className="py-3">METRIC</th>
                <th className="py-3">DESCRIPTION</th>
                <th className="py-3 text-right">AMOUNT</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-200/40 hover:bg-slate-50 transition-colors duration-150">
                <td className="py-4 font-semibold">Tax Collected</td>
                <td className="py-4 text-slate-600">GST/VAT collected from paid invoices</td>
                <td className="py-4 text-right font-semibold text-green-600">{money(gstSummary.taxCollected, currency)}</td>
              </tr>
              <tr className="border-b border-slate-200/40 hover:bg-slate-50 transition-colors duration-150">
                <td className="py-4 font-semibold">Tax Pending</td>
                <td className="py-4 text-slate-600">GST/VAT on unpaid invoices</td>
                <td className="py-4 text-right font-semibold text-orange-600">{money(gstSummary.taxPending, currency)}</td>
              </tr>
              <tr className="border-b border-slate-200/40 hover:bg-slate-50 transition-colors duration-150">
                <td className="py-4 font-semibold">Input Tax Credit</td>
                <td className="py-4 text-slate-600">Tax paid on business expenses</td>
                <td className="py-4 text-right font-semibold text-blue-600">-{money(gstSummary.inputTaxCredit, currency)}</td>
              </tr>
              <tr className="hover:bg-slate-50 transition-colors duration-150">
                <td className="py-4 font-bold">Net Tax Payable</td>
                <td className="py-4 text-slate-600">Amount to be paid to government</td>
                <td className="py-4 text-right font-bold text-purple-600 text-lg">
                  {money(Math.max(0, gstSummary.taxPayable), currency)}
                </td>
              </tr>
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