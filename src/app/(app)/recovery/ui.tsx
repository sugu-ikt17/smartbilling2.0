"use client";

import Button from "@/components/ui/Button";
import Link from "next/link";
import { useState } from "react";

export default function RecoveryActions({ businessId, invoiceId }: { businessId: string; invoiceId: string }) {
  const [sending, setSending] = useState(false);

  async function send() {
    setSending(true);
    await fetch("/api/v1/recovery/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ businessId, invoiceId }),
    });
    setSending(false);
    alert("Reminder sent (or already sent).");
  }

  return (
    <div className="inline-flex items-center gap-2">
      <Button variant="secondary" onClick={send} disabled={sending}>
        {sending ? "Sending..." : "Send Reminder"}
      </Button>
      <Link className="text-sm font-semibold text-[#2F7DFF]" href={`/invoices/${invoiceId}`}>
        View
      </Link>
    </div>
  );
}