import { prisma } from "../src/lib/prisma";
import { hash } from "bcryptjs";

async function main() {
  const password = await hash("Password123!", 10);

  const user = await prisma.user.upsert({
    where: { email: "owner@demo.com" },
    update: {},
    create: {
      email: "owner@demo.com",
      name: "Alex Morgan",
      password,
      role: "OWNER"
    },
  });

  const business = await prisma.business.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      name: "SaaS Billing Co",
      region: "IN",
      currency: "INR",
      gstVatNumber: "27ABCDE1234F1Z5",
      userId: user.id
    },
  });

  let client = await prisma.client.findFirst({
    where: { email: "billing@techcorp.com", businessId: business.id }
  });

  if (!client) {
    client = await prisma.client.create({
      data: { businessId: business.id, name: "TechCorp Inc.", email: "billing@techcorp.com" },
    });
  }

  await prisma.invoice.upsert({
    where: { number: "INV-2026-001" },
    update: {},
    create: {
      businessId: business.id,
      clientId: client.id,
      number: "INV-2026-001",
      status: "PENDING",
      dueDate: new Date(Date.now() + 7 * 24 * 3600 * 1000),
      issueDate: new Date(),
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