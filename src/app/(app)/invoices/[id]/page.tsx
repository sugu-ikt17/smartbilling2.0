"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useParams } from "next/navigation";
import Card from "@/components/ui/Card";
import Link from "next/link";
import Button from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { apiClient } from "@/lib/api-client";
import { storage } from "@/lib/local-storage";
import type { Invoice, Client, Business } from "@/lib/types";

const USE_API = process.env.NEXT_PUBLIC_USE_API === 'true';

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

export default function InvoiceDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError(null);

        let inv: Invoice | undefined;
        let bus: Business | null;
        let cli: Client | undefined;

        if (USE_API) {
          inv = await apiClient.getInvoice(id);
          bus = await apiClient.getBusiness(); // Assuming current business
          if (inv) {
            cli = await apiClient.getClient(inv.clientId);
          }
        } else {
          inv = storage.getInvoice(id);
          bus = storage.getBusiness();
          if (inv) {
            const allClients = storage.getClients();
            cli = allClients.find(c => c.id === inv?.clientId);
          }
        }

        if (!inv) {
          setError("Invoice not found");
          return;
        }

        setInvoice(inv);
        setBusiness(bus);
        setClient(cli || {
          id: "", businessId: "", name: "Unknown Client", email: "",
          createdAt: "", updatedAt: ""
        });

      } catch (err) {
        console.error("Failed to load invoice", err);
        setError("Failed to load invoice details");
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      loadData();
    }
  }, [id]);

  const handleStatusChange = async (newStatus: Invoice["status"]) => {
    if (!invoice) return;
    setActionLoading(true);

    try {
      const updatedData = { ...invoice, status: newStatus };

      if (USE_API) {
        await apiClient.updateInvoice(invoice.id, { status: newStatus });
      } else {
        storage.updateInvoice(invoice.id, updatedData);
      }

      setInvoice(updatedData);
    } catch (err) {
      console.error("Failed to update status", err);
      alert("Failed to update invoice status");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!invoice || !confirm("Are you sure you want to delete this invoice?")) return;
    setActionLoading(true);

    try {
      if (USE_API) {
        await apiClient.deleteInvoice(invoice.id);
      } else {
        storage.deleteInvoice(invoice.id);
      }
      router.push("/invoices");
    } catch (err) {
      console.error("Failed to delete invoice", err);
      alert("Failed to delete invoice");
      setActionLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !invoice || !client) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-semibold text-red-600">{error || "Invoice not found"}</h3>
        <Link href="/invoices" className="text-blue-600 hover:underline mt-4 inline-block">
          ← Back to Invoices
        </Link>
      </div>
    );
  }

  const isOverdue = invoice.status === "PENDING" && new Date(invoice.dueDate) < new Date();
  const displayStatus = isOverdue ? "OVERDUE" : invoice.status;

  return (
    <div className="space-y-6 print:space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4 print:hidden">
        <div>
          <div className="text-3xl font-extrabold flex items-center gap-3">
            <span>Invoice #{invoice.number}</span>
            <StatusBadge status={displayStatus as any} />
          </div>
          <div className="mt-1 text-sm text-slate-500">
            Created on {fmtDate(invoice.issueDate)}
          </div>
        </div>
        <div className="flex gap-2">
          <Link href="/invoices">
            <Button variant="ghost">Back</Button>
          </Link>
          <Button variant="outline" onClick={handlePrint}>
            🖨️ Print
          </Button>
          {invoice.status !== "PAID" && (
            <Button
              onClick={() => handleStatusChange("PAID")}
              disabled={actionLoading}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              ✓ Mark as Paid
            </Button>
          )}
          <Button
            variant="ghost"
            onClick={handleDelete}
            disabled={actionLoading}
            className="text-red-500 hover:text-red-700 hover:bg-red-50"
          >
            Delete
          </Button>
        </div>
      </div>

      <Card className="p-8 print:shadow-none print:border-none">
        {/* Invoice Header */}
        <div className="flex justify-between items-start border-b border-slate-100 pb-8 mb-8">
          <div>
            <div className="text-2xl font-bold text-slate-900 mb-1">{business?.name || "Your Business"}</div>
            <div className="text-slate-500 text-sm">
              {business?.region === "IN" ? "GSTIN: " : "VAT ID: "}
              {business?.gstVatNumber || "Not set"}
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-slate-500 uppercase tracking-wider mb-1">Amount Due</div>
            <div className="text-3xl font-extrabold text-[#2F7DFF]">
              {money(invoice.total, invoice.currency)}
            </div>
            <div className="text-sm text-slate-500 mt-1">
              Due by {fmtDate(invoice.dueDate)}
            </div>
          </div>
        </div>

        {/* Client & Invoice Info */}
        <div className="grid grid-cols-2 gap-8 mb-8">
          <div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Bill To</div>
            <div className="font-semibold text-slate-900 text-lg">{client.name}</div>
            <div className="text-slate-500">{client.email}</div>
            {client.address && <div className="text-slate-500 whitespace-pre-wrap">{client.address}</div>}
            {client.gstVatNumber && (
              <div className="text-slate-500 mt-1 text-sm">Tax ID: {client.gstVatNumber}</div>
            )}
          </div>
          <div className="text-right">
            <div className="inline-block text-left">
              <div className="grid grid-cols-2 gap-x-8 gap-y-1 text-sm">
                <div className="text-slate-500">Invoice Number:</div>
                <div className="font-semibold text-slate-900">#{invoice.number}</div>

                <div className="text-slate-500">Issue Date:</div>
                <div className="font-semibold text-slate-900">{fmtDate(invoice.issueDate)}</div>

                <div className="text-slate-500">Status:</div>
                <div className="font-semibold">
                  <span className={invoice.status === "PAID" ? "text-emerald-600" : "text-amber-600"}>
                    {displayStatus}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div className="mb-8 overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b-2 border-slate-100">
                <th className="py-3 text-xs font-bold text-slate-400 uppercase tracking-wider w-1/2">Description</th>
                <th className="py-3 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Qty</th>
                <th className="py-3 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Price</th>
                <th className="py-3 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Total</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {invoice.items.map((item) => (
                <tr key={item.id} className="border-b border-slate-50">
                  <td className="py-4 font-medium text-slate-700">
                    {item.description}
                  </td>
                  <td className="py-4 text-right text-slate-500">{item.quantity}</td>
                  <td className="py-4 text-right text-slate-500">{money(item.unitPrice, invoice.currency)}</td>
                  <td className="py-4 text-right font-semibold text-slate-700">
                    {money(item.lineTotal || (item.quantity * item.unitPrice), invoice.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end mb-8">
          <div className="w-64 space-y-2">
            <div className="flex justify-between text-sm text-slate-500">
              <span>Subtotal</span>
              <span>{money(invoice.subtotal, invoice.currency)}</span>
            </div>
            <div className="flex justify-between text-sm text-slate-500">
              <span>Tax</span>
              <span>{money(invoice.taxTotal, invoice.currency)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-slate-900 pt-2 border-t border-slate-100">
              <span>Total</span>
              <span>{money(invoice.total, invoice.currency)}</span>
            </div>
          </div>
        </div>

        {/* Notes */}
        {invoice.notes && (
          <div className="mb-8 pt-8 border-t border-slate-100">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Notes</div>
            <div className="text-sm text-slate-600 whitespace-pre-wrap">{invoice.notes}</div>
          </div>
        )}

        {/* Footer */}
        <div className="text-center text-xs text-slate-400 pt-8 mt-8 border-t border-slate-100">
          <p>Thank you for your business!</p>
        </div>
      </Card>
    </div>
  );
}