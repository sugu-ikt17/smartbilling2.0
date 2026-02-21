import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { fmtDate, money } from "@/lib/format";
import InvoiceDetailActions from "./ui";

export default async function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.email) redirect("/login");

  const { id } = await params;

  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: { client: true, items: true },
  });

  if (!invoice) redirect("/invoices");

  const computedStatus =
    invoice.status === "PENDING" && invoice.dueDate < new Date() ? "OVERDUE" : invoice.status;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-3xl font-extrabold">Invoice #{invoice.number}</div>
          <div className="mt-1 text-sm text-slate-500">
            Issued {fmtDate(invoice.issueDate)} • Due {fmtDate(invoice.dueDate)}
          </div>
        </div>

        <InvoiceDetailActions invoiceId={invoice.id} status={invoice.status} />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-sm text-slate-500">Bill To</div>
              <div className="mt-1 text-lg font-extrabold">{invoice.client.name}</div>
              <div className="text-sm text-slate-600">{invoice.client.email ?? "—"}</div>
            </div>
            <StatusBadge status={computedStatus as any} />
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-slate-500">
                <tr className="border-b border-slate-200/60">
                  <th className="py-3">DESCRIPTION</th>
                  <th className="py-3">QTY</th>
                  <th className="py-3">UNIT</th>
                  <th className="py-3 text-right">TOTAL</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((it) => (
                  <tr key={it.id} className="border-b border-slate-200/40 last:border-b-0">
                    <td className="py-4 font-semibold">{it.description}</td>
                    <td className="py-4">{it.quantity}</td>
                    <td className="py-4">{money(Number(it.unitPrice), invoice.currency)}</td>
                    <td className="py-4 text-right font-extrabold">{money(Number(it.lineTotal), invoice.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {invoice.notes ? (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white px-4 py-4 text-sm text-slate-600">
              <div className="text-xs font-semibold text-slate-500">Notes</div>
              <div className="mt-1">{invoice.notes}</div>
            </div>
          ) : null}
        </Card>

        <Card className="p-6 h-fit">
          <div className="text-sm font-extrabold">Totals</div>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Subtotal</span>
              <span className="font-semibold">{money(Number(invoice.subtotal), invoice.currency)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Tax</span>
              <span className="font-semibold">{money(Number(invoice.taxTotal), invoice.currency)}</span>
            </div>
            <div className="h-px bg-slate-200/70" />
            <div className="flex items-center justify-between">
              <span className="text-slate-900 font-extrabold">Total</span>
              <span className="text-slate-900 font-extrabold">{money(Number(invoice.total), invoice.currency)}</span>
            </div>
          </div>

          <div className="mt-6 grid gap-2">
            <a href={`/api/v1/invoices/${invoice.id}/pdf`}>
              <Button variant="secondary" className="w-full">Download PDF</Button>
            </a>
            <a href="/invoices">
              <Button variant="ghost" className="w-full">Back to invoices</Button>
            </a>
          </div>
        </Card>
      </div>
    </div>
  );
}