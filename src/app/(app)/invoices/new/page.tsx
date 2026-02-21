"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Card from "@/components/ui/Card";
import Link from "next/link";
import Button from "@/components/ui/Button";
import { apiClient } from "@/lib/api-client";
import { storage } from "@/lib/local-storage";
import { auth } from "@/lib/local-auth";
import type { Client, InvoiceItem } from "@/lib/types";

const USE_API = process.env.NEXT_PUBLIC_USE_API === 'true';

export default function NewInvoicePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState<Client[]>([]);
  const [items, setItems] = useState<InvoiceItem[]>([
    { id: "1", description: "", quantity: 1, unitPrice: 0, taxRate: 0, lineTotal: 0 }
  ]);
  const [selectedClientId, setSelectedClientId] = useState("");
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [notes, setNotes] = useState("");
  const [taxRate, setTaxRate] = useState(0);

  // Load clients on mount
  useEffect(() => {
    async function loadClients() {
      if (USE_API) {
        try {
          const data = await apiClient.getClients();
          setClients(data);
          if (data.length > 0) setSelectedClientId(data[0].id);
        } catch (err) {
          console.error("Failed to load clients", err);
        }
      } else {
        const data = storage.getClients();
        setClients(data);
        if (data.length > 0) setSelectedClientId(data[0].id);
      }
    }
    loadClients();
  }, []);

  // Update line totals when items change
  const updateItem = (index: number, field: keyof InvoiceItem, value: any) => {
    const newItems = [...items];
    const item = { ...newItems[index], [field]: value };

    // Recalculate line total
    if (field === "quantity" || field === "unitPrice") {
      item.lineTotal = item.quantity * item.unitPrice;
    }

    newItems[index] = item;
    setItems(newItems);
  };

  const addItem = () => {
    setItems([
      ...items,
      {
        id: Math.random().toString(36).substring(7),
        description: "",
        quantity: 1,
        unitPrice: 0,
        taxRate: 0,
        lineTotal: 0
      }
    ]);
  };

  const removeItem = (index: number) => {
    if (items.length === 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const calculateTotals = () => {
    const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    const taxTotal = subtotal * (taxRate / 100);
    const total = subtotal + taxTotal;
    return { subtotal, taxTotal, total };
  };

  const handleSubmit = async () => {
    if (!selectedClientId) {
      alert("Please select a client");
      return;
    }

    try {
      setLoading(true);
      const totals = calculateTotals();

      const invoiceData = {
        businessId: "", // Handled by backend/storage
        clientId: selectedClientId,
        number: "", // Handled by backend/storage
        status: "PENDING" as const,
        issueDate,
        dueDate,
        items: items.map(item => ({
          ...item,
          taxRate: taxRate, // Apply global tax rate to items
          lineTotal: item.quantity * item.unitPrice
        })),
        notes,
        ...totals,
        currency: "INR", // Default for now
        region: "IN"
      };

      if (USE_API) {
        await apiClient.createInvoice(invoiceData);
      } else {
        storage.createInvoice(invoiceData);
      }

      router.push("/invoices");
      router.refresh();
    } catch (err) {
      console.error("Failed to create invoice", err);
      alert("Failed to create invoice. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const totals = calculateTotals();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-3xl font-extrabold">Create New Invoice</div>
          <div className="mt-1 text-sm text-slate-500">
            Create a new invoice for your client
          </div>
        </div>
        <div className="flex gap-2">
          <Link href="/invoices">
            <Button variant="ghost">Cancel</Button>
          </Link>
          <Button onClick={handleSubmit} disabled={loading || !selectedClientId}>
            {loading ? "Creating..." : "Create Invoice"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-bold mb-4">Invoice Details</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">To Client</label>
                {clients.length > 0 ? (
                  <select
                    className="w-full p-2 border border-slate-300 rounded-md"
                    value={selectedClientId}
                    onChange={(e) => setSelectedClientId(e.target.value)}
                  >
                    {clients.map(client => (
                      <option key={client.id} value={client.id}>{client.name}</option>
                    ))}
                  </select>
                ) : (
                  <div className="text-sm text-red-500">
                    No clients found. <Link href="/clients/new" className="underline">Add a client first</Link>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Issue Date</label>
                  <input
                    type="date"
                    className="w-full p-2 border border-slate-300 rounded-md"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    className="w-full p-2 border border-slate-300 rounded-md"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="mt-8">
              <label className="block text-sm font-medium text-slate-700 mb-2">Items</label>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="p-2 w-[40%]">Description</th>
                      <th className="p-2 w-[15%]">Qty</th>
                      <th className="p-2 w-[20%]">Price</th>
                      <th className="p-2 w-[15%]">Total</th>
                      <th className="p-2 w-[10%]"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, index) => (
                      <tr key={item.id} className="border-b border-slate-100">
                        <td className="p-2">
                          <input
                            className="w-full p-1 border border-slate-300 rounded"
                            placeholder="Item description"
                            value={item.description}
                            onChange={(e) => updateItem(index, "description", e.target.value)}
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="number"
                            min="1"
                            className="w-full p-1 border border-slate-300 rounded"
                            value={item.quantity}
                            onChange={(e) => updateItem(index, "quantity", Number(e.target.value))}
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="number"
                            min="0"
                            className="w-full p-1 border border-slate-300 rounded"
                            value={item.unitPrice}
                            onChange={(e) => updateItem(index, "unitPrice", Number(e.target.value))}
                          />
                        </td>
                        <td className="p-2 font-mono text-right">
                          {(item.quantity * item.unitPrice).toFixed(2)}
                        </td>
                        <td className="p-2 text-center">
                          <button
                            onClick={() => removeItem(index)}
                            className="text-slate-400 hover:text-red-500"
                          >
                            ×
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button
                onClick={addItem}
                className="mt-2 text-sm text-blue-600 font-medium hover:underline"
              >
                + Add Line Item
              </button>
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
              <textarea
                className="w-full p-2 border border-slate-300 rounded-md h-24"
                placeholder="Additional notes, payment terms, etc."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6 bg-slate-50">
            <h3 className="text-lg font-bold mb-4">Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{totals.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-slate-600">
                <span>Tax Rate (%)</span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  className="w-16 p-1 border border-slate-300 rounded text-right"
                  value={taxRate}
                  onChange={(e) => setTaxRate(Number(e.target.value))}
                />
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Tax Amount</span>
                <span>{totals.taxTotal.toFixed(2)}</span>
              </div>
              <div className="border-t border-slate-200 my-2 pt-2 flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>{totals.total.toFixed(2)}</span>
              </div>
            </div>

            <div className="mt-6">
              <Button onClick={handleSubmit} disabled={loading || !selectedClientId} className="w-full py-2">
                {loading ? "Creating Invoice..." : "Create Invoice"}
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}