"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

export default function ExpensesToolbar({ businessId }: { businessId: string }) {
  const [open, setOpen] = useState(false);

  const [vendor, setVendor] = useState("");
  const [category, setCategory] = useState("Software");
  const [amount, setAmount] = useState<number>(0);
  const [status, setStatus] = useState<"PAID" | "PENDING" | "OVERDUE">("PAID");
  const [expenseDate, setExpenseDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [receiptUrl, setReceiptUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function save() {
    setSaving(true);
    setErr(null);

    const res = await fetch("/api/v1/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        businessId,
        vendor,
        category,
        amount,
        status,
        expenseDate,
        receiptUrl,
        notes,
      }),
    });

    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setErr(j.error ?? "Failed to add expense");
      setSaving(false);
      return;
    }

    setOpen(false);
    location.reload();
  }

  return (
    <>
      <div className="flex items-center gap-3">
        <div className="hidden md:flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2">
          <span className="text-slate-400">🔎</span>
          <input className="w-[240px] text-sm outline-none" placeholder="Search expenses..." />
        </div>

        <Button onClick={() => setOpen(true)}>Upload Bill</Button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm" onClick={() => setOpen(false)} />

          <div className="absolute left-1/2 top-1/2 w-[92vw] max-w-xl -translate-x-1/2 -translate-y-1/2">
            <Card className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xl font-extrabold">Upload Bill</div>
                  <div className="mt-1 text-sm text-slate-500">Add an expense record (receipt optional).</div>
                </div>
                <button
                  className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white text-slate-600"
                  onClick={() => setOpen(false)}
                >
                  ×
                </button>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-slate-700">Vendor</label>
                  <input className="input mt-2 w-full" value={vendor} onChange={(e) => setVendor(e.target.value)} placeholder="Amazon Business" />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700">Date</label>
                  <input className="input mt-2 w-full" type="date" value={expenseDate} onChange={(e) => setExpenseDate(e.target.value)} />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700">Category</label>
                  <select className="input mt-2 w-full" value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option>Office Supplies</option>
                    <option>Software</option>
                    <option>Utilities</option>
                    <option>Marketing</option>
                    <option>Travel</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700">Status</label>
                  <select className="input mt-2 w-full" value={status} onChange={(e) => setStatus(e.target.value as any)}>
                    <option value="PAID">Paid</option>
                    <option value="PENDING">Pending</option>
                    <option value="OVERDUE">Overdue</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="text-xs font-semibold text-slate-700">Amount</label>
                  <input
                    className="input mt-2 w-full"
                    type="number"
                    step="0.01"
                    min={0}
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    placeholder="0.00"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-xs font-semibold text-slate-700">Receipt URL (optional)</label>
                  <input
                    className="input mt-2 w-full"
                    value={receiptUrl}
                    onChange={(e) => setReceiptUrl(e.target.value)}
                    placeholder="https://..."
                  />
                  <div className="mt-1 text-xs text-slate-500">
                    For production, connect S3/R2 uploads and store the returned URL here.
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="text-xs font-semibold text-slate-700">Notes (optional)</label>
                  <textarea
                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:ring-4 focus:ring-[#2F7DFF]/10"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Anything else..."
                  />
                </div>
              </div>

              {err && (
                <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {err}
                </div>
              )}

              <div className="mt-6 flex items-center justify-end gap-2">
                <Button variant="secondary" onClick={() => setOpen(false)} disabled={saving}>
                  Cancel
                </Button>
                <Button onClick={save} disabled={saving}>
                  {saving ? "Saving..." : "Save Expense"}
                </Button>
              </div>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}