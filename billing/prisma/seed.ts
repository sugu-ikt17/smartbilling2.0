import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

async function main() {
  const passwordHash = await bcrypt.hash("Password123!", 10);

  const user = await prisma.user.upsert({
    where: { email: "owner@demo.com" },
    update: {},
    create: { email: "owner@demo.com", name: "Alex Morgan", passwordHash, role: "OWNER" },
  });

  const business = await prisma.business.create({
    data: {
      name: "SaaS Billing Co",
      region: "IN",
      currency: "INR",
      gstVatNumber: "27ABCDE1234F1Z5",
      members: { create: { userId: user.id, role: "OWNER" } },
      taxRules: { create: { region: "IN", name: "GST", rate: 18 } },
    },
  });

  const client = await prisma.client.create({
    data: { businessId: business.id, name: "TechCorp Inc.", email: "billing@techcorp.com" },
  });

  await prisma.invoice.create({
    data: {
      businessId: business.id,
      clientId: client.id,
      number: "INV-2026-001",
      status: "PENDING",
      dueDate: new Date(Date.now() + 7 * 24 * 3600 * 1000),
      subtotal: 1000,
      taxTotal: 180,
      total: 1180,
      currency: "INR",
      region: "IN",
      items: { create: [{ description: "Consulting", quantity: 1, unitPrice: 1000, taxRate: 18, lineTotal: 1180 }] },
    },
  });
}

main().finally(() => prisma.$disconnect());