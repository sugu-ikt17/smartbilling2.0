"use client";

import { useEffect, useState } from "react";
import { storage } from "@/lib/local-storage";
import { apiClient } from "@/lib/api-client";
import { auth } from "@/lib/local-auth";
import type { Expense } from "@/lib/types";
import Card from "@/components/ui/Card";
import DataTable from "@/components/ui/DataTable";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { useRouter } from "next/navigation";

function money(n: number, currency: string) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(n);
}

const EXPENSE_CATEGORIES = [
  "Office Supplies",
  "Travel",
  "Utilities",
  "Software",
  "Marketing",
  "Other",
];

const CATEGORY_COLORS: Record<string, string> = {
  "Office Supplies": "#3b82f6",
  Travel: "#8b5cf6",
  Utilities: "#ec4899",
  Software: "#10b981",
  Marketing: "#f59e0b",
  Other: "#6b7280",
};



const USE_API = process.env.NEXT_PUBLIC_USE_API === 'true';

export default function ExpensesPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [currency, setCurrency] = useState("INR");
  const [formData, setFormData] = useState({
    category: "Software",
    amount: "",
    description: "",
    date: new Date().toISOString().split("T")[0],
  });

  const loadExpenses = async () => {
    if (!auth.isAuthenticated()) {
      router.push("/login");
      return;
    }

    setLoading(true);
    try {
      let allExpenses: Expense[];
      let business: any;

      if (USE_API) {
        // Fetch from API
        const [expData, busData] = await Promise.all([
          apiClient.getExpenses(),
          apiClient.getBusiness()
        ]);
        allExpenses = expData;
        business = busData;
      } else {
        // Fetch from localStorage
        allExpenses = storage.getExpenses();
        business = storage.getBusiness();
      }

      setExpenses(allExpenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      setCurrency(business?.currency || "INR");
    } catch (err) {
      console.error("Failed to load expenses", err);
      // Fallback to local storage if API fails
      const allExpenses = storage.getExpenses();
      const business = storage.getBusiness(); // Still try to get business from storage for currency
      setExpenses(allExpenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      setCurrency(business?.currency || "INR");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExpenses();
  }, [router]);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();

    const expenseData = {
      businessId: "", // Handled by backend/storage
      date: new Date(formData.date).toISOString(),
      category: formData.category,
      amount: parseFloat(formData.amount),
      description: formData.description,
    };

    try {
      if (USE_API) {
        await apiClient.createExpense(expenseData);
      } else {
        storage.createExpense(expenseData);
      }

      setShowAddModal(false);
      setFormData({
        category: "Software",
        amount: "",
        description: "",
        date: new Date().toISOString().split("T")[0],
      });
      loadExpenses();
    } catch (err) {
      console.error("Failed to add expense", err);
      alert("Failed to add expense");
    }
  };

  const handleDeleteExpense = async (id: string) => {
    if (confirm("Are you sure you want to delete this expense?")) {
      try {
        if (USE_API) {
          await apiClient.deleteExpense(id);
        } else {
          storage.deleteExpense(id);
        }
        loadExpenses();
      } catch (err) {
        console.error("Failed to delete expense", err);
        alert("Failed to delete expense");
      }
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  // Calculate category breakdown for pie chart
  const categoryData = EXPENSE_CATEGORIES.map((category) => ({
    name: category,
    value: expenses.filter((e) => e.category === category).reduce((sum, e) => sum + e.amount, 0),
  })).filter((d) => d.value > 0);

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-3xl font-extrabold">Expenses</div>
          <div className="mt-1 text-sm text-slate-500">Track spending, upload bills, and stay on budget.</div>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-[#2F7DFF] text-white rounded-lg font-semibold hover:bg-[#1e5fd6] transition-all duration-200 hover:shadow-lg hover:scale-105"
        >
          + Add Expense
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-5 md:grid-cols-3">
        <Card className="p-6 hover:shadow-lg transition-shadow duration-300">
          <div className="text-sm text-slate-500 font-semibold">Total Expenses</div>
          <div className="text-3xl font-extrabold mt-2 bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent">
            {money(totalExpenses, currency)}
          </div>
        </Card>
        <Card className="p-6 hover:shadow-lg transition-shadow duration-300">
          <div className="text-sm text-slate-500 font-semibold">This Month</div>
          <div className="text-3xl font-extrabold mt-2">
            {money(
              expenses
                .filter((e) => {
                  const expDate = new Date(e.date);
                  const now = new Date();
                  return expDate.getMonth() === now.getMonth() && expDate.getFullYear() === now.getFullYear();
                })
                .reduce((sum, e) => sum + e.amount, 0),
              currency
            )}
          </div>
        </Card>
        <Card className="p-6 hover:shadow-lg transition-shadow duration-300">
          <div className="text-sm text-slate-500 font-semibold">Total Transactions</div>
          <div className="text-3xl font-extrabold mt-2">{expenses.length}</div>
        </Card>
      </div>

      {/* Category Breakdown Chart */}
      {categoryData.length > 0 && (
        <Card className="p-6">
          <div className="text-lg font-bold mb-4">Expenses by Category</div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name] || "#999"} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => money(value, currency)} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Expenses Table */}
      <DataTable title="All Expenses">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-slate-500">
              <tr className="border-b border-slate-200/60">
                <th className="py-3">DATE</th>
                <th className="py-3">CATEGORY</th>
                <th className="py-3">DESCRIPTION</th>
                <th className="py-3">AMOUNT</th>
                <th className="py-3 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((exp) => (
                <tr
                  key={exp.id}
                  className="border-b border-slate-200/40 last:border-b-0 hover:bg-slate-50 transition-colors duration-150"
                >
                  <td className="py-4 text-slate-600">{new Date(exp.date).toLocaleDateString()}</td>
                  <td className="py-4">
                    <span
                      className="px-3 py-1 rounded-full text-xs font-semibold"
                      style={{
                        backgroundColor: `${CATEGORY_COLORS[exp.category]}20`,
                        color: CATEGORY_COLORS[exp.category],
                      }}
                    >
                      {exp.category}
                    </span>
                  </td>
                  <td className="py-4 font-semibold">{exp.description}</td>
                  <td className="py-4 font-semibold text-red-600">{money(exp.amount, currency)}</td>
                  <td className="py-4 text-right">
                    <button
                      onClick={() => handleDeleteExpense(exp.id)}
                      className="text-red-500 hover:text-red-700 font-semibold transition-colors"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {expenses.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    No expenses yet. Add your first expense.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </DataTable>

      {/* Add Expense Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fadeIn">
          <Card className="p-6 w-full max-w-md m-4 animate-scaleIn">
            <h2 className="text-2xl font-bold mb-4">Add New Expense</h2>
            <form onSubmit={handleAddExpense} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Date</label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2F7DFF]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2F7DFF]"
                >
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Amount ({currency})</label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2F7DFF]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Description</label>
                <input
                  type="text"
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2F7DFF]"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2 border border-slate-300 rounded-lg font-semibold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-[#2F7DFF] text-white rounded-lg font-semibold hover:bg-[#1e5fd6] transition-all hover:shadow-lg"
                >
                  Add Expense
                </button>
              </div>
            </form>
          </Card>
        </div>
      )}

      <style jsx global>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-in-out;
        }
        .animate-scaleIn {
          animation: scaleIn 0.2s ease-out;
        }
      `}</style>
    </div>
  );
}