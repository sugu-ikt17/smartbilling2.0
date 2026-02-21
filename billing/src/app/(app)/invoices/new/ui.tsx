"use client";

import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { money } from "@/lib/format";
import Link from "next/link";
import { useMemo, useState } from "react";

type Client = { id: string; name: string; email: string | null };

type Item = {
  description: string;
  quantity: number;
  unitPrice: number;
};

export default function CreateInvoiceForm(props: {
  businessId: string;
  currency: string;
  region: string;
  taxName: string;
  taxRate: number;
  clients: Client[];
}) {
  const [clientId, setClientId] = useState(props.clients[0]?.id ?? "");
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().slice(0, 10);
  });
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<Item[]>([
    { description: "Consulting Services", quantity: 1, unitPrice: 1000 },
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const totals = useMemo(() => {
    const subtotal = items.reduce((s, it) => s + it.quantity * it.unitPrice, 0);
    const taxTotal = subtotal * (props.taxRate / 100);
    const total = subtotal + taxTotal;
    return { subtotal, taxTotal, total };
  }, [items, props.taxRate]);

  function updateItem(i: number, patch: Partial<Item>) {
    setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
  }

  function addItem() {
    setItems((prev) => [...prev, { description: "", quantity: 1, unitPrice: 0 }]);
  }

  function removeItem(i: number) {
    setItems((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function quickAddClient() {
    const name = prompt("Client name?");
    if (!name) return;
    const email = prompt("Client email? (optional)") ?? "";

    const res = await fetch("/api/v1/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ businessId: props.businessId, name, email }),
    });
    if (!res.ok) {
      alert("Failed to create client");
      return;
    }
    const { client } = await res.json();
    // refresh simple way
    location.reload();
    setClientId(client.id);
  }

  async function submit() {
    setSubmitting(true);
    setErr(null);

    if (!clientId) {
      setErr("Please select a client.");
      setSubmitting(false);
      return;
    }
    if (items.some((it) => !it.description.trim())) {
      setErr("Each line item needs a description.");
      setSubmitting(false);
      return;
    }

    const res = await fetch("/api/v1/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        businessId: props.businessId,
        clientId,
        dueDate,
        notes,
        items: items.map((it) => ({
          description: it.description,
          quantity: Number(it.quantity),
          unitPrice: Number(it.unitPrice),
        })),
      }),
    });

    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setErr(j.error ?? "Failed to create invoice");
      setSubmitting(false);
      return;
    }

    const j = await res.json();
    window.location.href = `/invoices/${j.invoice.id}`;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-3xl font-extrabold">Create Invoice</div>
          <div className="mt-1 text-sm text-slate-500">
            Auto-calculates {props.taxName} ({props.taxRate}%)
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/invoices">
            <Button variant="secondary">Back</Button>
          </Link>
          <Button onClick={submit} disabled={submitting}>
            {submitting ? "Creating..." : "Create & Save"}
          </Button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
        <Card className="p-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-700">Client</label>
              <div className="mt-2 flex gap-2">
                <select
                  className="input w-full"
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                >
                  <option value="" disabled>
                    Select client
                  </option>
                  {props.clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}{c.email ? ` (${c.email})` : ""}
                    </option>
                  ))}
                </select>
                <Button variant="secondary" onClick={quickAddClient} type="button">
                  + Client
                </Button>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">Due Date</label>
              <input
                type="date"
                className="input mt-2 w-full"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          <div className="mt-6">
            <div className="text-sm font-extrabold">Line Items</div>

            <div className="mt-4 space-y-3">
              {items.map((it, idx) => (
                <div key={idx} className="grid gap-3 md:grid-cols-[1fr_110px_140px_40px]">
                  <input
                    className="input w-full"
                    placeholder="Description (e.g. Web design)"
                    value={it.description}
                    onChange={(e) => updateItem(idx, { description: e.target.value })}
                  />
                  <input
                    className="input w-full"
                    type="number"
                    min={1}
                    value={it.quantity}
                    onChange={(e) => updateItem(idx, { quantity: Number(e.target.value) })}
                  />
                  <input
                    className="input w-full"
                    type="number"
                    min={0}
                    step="0.01"
                    value={it.unitPrice}
                    onChange={(e) => updateItem(idx, { unitPrice: Number(e.target.value) })}
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="grid h-11 w-11 place-items-center rounded-full border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                    title="Remove"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-4">
              <Button variant="secondary" onClick={addItem} type="button">
                + Add item
              </Button>
            </div>
          </div>

          <div className="mt-6">
            <label className="text-xs font-semibold text-slate-700">Notes</label>
            <textarea
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:ring-4 focus:ring-[#2F7DFF]/10"
              rows={4}
              placeholder="Payment terms, thank you message, etc."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          {err && (
            <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {err}
            </div>
          )}
        </Card>

        <Card className="p-6 h-fit">
          <div className="text-sm font-extrabold">Summary</div>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Subtotal</span>
              <span className="font-semibold">{money(totals.subtotal, props.currency)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">
                {props.taxName} ({props.taxRate}%)
              </span>
              <span className="font-semibold">{money(totals.taxTotal, props.currency)}</span>
            </div>
            <div className="h-px bg-slate-200/70" />
            <div className="flex items-center justify-between">
              <span className="text-slate-900 font-extrabold">Total</span>
              <span className="text-slate-900 font-extrabold">
                {money(totals.total, props.currency)}
              </span>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-[#F6FAFF] px-4 py-4 text-sm text-slate-600">
            Invoice will be created as <span className="font-semibold">Pending</span>. You can mark as Paid from the invoice page.
          </div>
        </Card>
      </div>
    </div>
  );
}