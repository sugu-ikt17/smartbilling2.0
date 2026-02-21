import { prisma } from "@/lib/prisma";

export async function getActiveTaxRate(businessId: string, region: string) {
  const rule = await prisma.taxRule.findFirst({
    where: { businessId, region, active: true },
    orderBy: { rate: "desc" },
  });
  return rule?.rate ? Number(rule.rate) : 0;
}

export function calcInvoiceTotals(items: { quantity: number; unitPrice: number; taxRate: number }[]) {
  const subtotal = items.reduce((s, it) => s + it.quantity * it.unitPrice, 0);
  const taxTotal = items.reduce((s, it) => s + (it.quantity * it.unitPrice) * (it.taxRate / 100), 0);
  const total = subtotal + taxTotal;
  return { subtotal, taxTotal, total };
}