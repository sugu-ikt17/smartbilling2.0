import { prisma } from "@/lib/prisma";

export async function nextInvoiceNumber(businessId: string, year = new Date().getFullYear()) {
  const key = `invoice:${year}`;
  const counter = await prisma.counter.upsert({
    where: { businessId_key: { businessId, key } },
    update: { value: { increment: 1 } },
    create: { businessId, key, value: 1 },
  });

  // format like: INV-2026-001
  return `INV-${year}-${String(counter.value).padStart(3, "0")}`;
}