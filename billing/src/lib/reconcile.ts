import { prisma } from "@/lib/prisma";

export async function reconcileInvoicePaidStatus(invoiceId: string) {
  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    select: { id: true, total: true, status: true },
  });
  if (!invoice) return;

  const sum = await prisma.payment.aggregate({
    where: { invoiceId, status: "SUCCEEDED" },
    _sum: { amount: true },
  });

  const paid = Number(sum._sum.amount ?? 0);
  const total = Number(invoice.total);

  if (paid >= total && invoice.status !== "PAID") {
    await prisma.invoice.update({
      where: { id: invoiceId },
      data: { status: "PAID" },
    });
  }
}