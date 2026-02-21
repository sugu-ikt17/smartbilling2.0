import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentBusinessIdByEmail } from "@/lib/current-business";
import CreateInvoiceForm from "./ui";

export default async function NewInvoicePage() {
  const session = await auth();
  if (!session?.user?.email) redirect("/login");

  const businessId = await getCurrentBusinessIdByEmail(session.user.email);
  if (!businessId) redirect("/signup");

  const business = await prisma.business.findUnique({
    where: { id: businessId },
    select: { id: true, region: true, currency: true, name: true },
  });
  if (!business) redirect("/signup");

  const tax = await prisma.taxRule.findFirst({
    where: { businessId, region: business.region, active: true },
    orderBy: { rate: "desc" },
    select: { rate: true, name: true },
  });

  const clients = await prisma.client.findMany({
    where: { businessId },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: { id: true, name: true, email: true },
  });

  return (
    <CreateInvoiceForm
      businessId={businessId}
      currency={business.currency}
      region={business.region}
      taxName={tax?.name ?? (business.region === "IN" ? "GST" : "VAT")}
      taxRate={Number(tax?.rate ?? 0)}
      clients={clients}
    />
  );
}