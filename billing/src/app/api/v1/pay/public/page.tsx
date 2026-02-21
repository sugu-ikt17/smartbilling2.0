import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { prisma } from "@/lib/prisma";
import { verifyPayToken } from "@/lib/paylink";
import { money, fmtDate } from "@/lib/format";

export default async function PayPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const sp = await searchParams;
  const token = sp.token;

  if (!token) {
    return (
      <div className="mx-auto max-w-lg px-6 py-12">
        <Card className="p-6">
          <div className="text-xl font-extrabold">Invalid payment link</div>
          <div className="mt-2 text-sm text-slate-500">Missing token.</div>
        </Card>
      </div>
    );
  }

  let invoiceId = "";
  try {
    const v = await verifyPayToken(token);
    invoiceId = v.invoiceId;
  } catch {
    return (
      <div className="mx-auto max-w-lg px-6 py-12">
        <Card className="p-6">
          <div className="text-xl font-extrabold">Invalid payment link</div>
          <div className="mt-2 text-sm text-slate-500">Token expired or invalid.</div>
        </Card>
      </div>
    );
  }

  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: { client: true, business: true },
  });

  if (!invoice) {
    return (
      <div className="mx-auto max-w-lg px-6 py-12">
        <Card className="p-6">
          <div className="text-xl font-extrabold">Invoice not found</div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[rgb(var(--bg))]">
      <div className="mx-auto max-w-lg px-6 py-12">
        <div className="mb-6 text-center">
          <div className="mx-auto grid h-11 w-11 place-items-center rounded-2xl bg-[#2F7DFF] text-white font-extrabold">S</div>
          <div className="mt-3 text-2xl font-extrabold">Pay Invoice</div>
          <div className="mt-1 text-sm text-slate-500">{invoice.business.name}</div>
        </div>

        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-sm text-slate-500">Invoice</div>
              <div className="text-lg font-extrabold">#{invoice.number}</div>
              <div className="mt-1 text-sm text-slate-600">
                Due {fmtDate(invoice.dueDate)} • Billed to {invoice.client.name}
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-slate-500">Amount</div>
              <div className="text-2xl font-extrabold">{money(Number(invoice.total), invoice.currency)}</div>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-white px-4 py-4 text-sm text-slate-600">
            Payment methods: UPI / Cards / NetBanking (gateway integration can be plugged in).
          </div>

          {/* Demo payment (manual success) */}
          <form action="/api/v1/pay/public" method="post" className="mt-6">
            <input type="hidden" name="token" value={token} />
            <Button className="w-full">Pay Now (Demo)</Button>
          </form>

          <div className="mt-3 text-xs text-slate-500">
            Demo mode: creates a successful payment record and marks invoice as paid.
          </div>
        </Card>
      </div>
    </div>
  );
}