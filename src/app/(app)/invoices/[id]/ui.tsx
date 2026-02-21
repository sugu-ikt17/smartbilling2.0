"use client";

import Button from "@/components/ui/Button";

export default function InvoiceDetailActions({
  invoiceId,
  status,
}: {
  invoiceId: string;
  status: string;
}) {
  async function markPaid() {
    await fetch(`/api/v1/invoices/${invoiceId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "PAID" }),
    });
    location.reload();
  }

  async function del() {
    const ok = confirm("Delete this invoice? This cannot be undone.");
    if (!ok) return;

    await fetch(`/api/v1/invoices/${invoiceId}`, { method: "DELETE" });
    window.location.href = "/invoices";
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {status !== "PAID" ? (
        <Button onClick={markPaid}>Mark as Paid</Button>
      ) : (
        <Button variant="secondary" disabled>
          Paid
        </Button>
      )}
      <Button variant="secondary" onClick={del}>
        Delete
      </Button>
    </div>
  );
}