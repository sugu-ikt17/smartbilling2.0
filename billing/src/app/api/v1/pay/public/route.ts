import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPayToken } from "@/lib/paylink";
import { reconcileInvoicePaidStatus } from "@/lib/reconcile";

export async function POST(req: Request) {
  const form = await req.formData();
  const token = String(form.get("token") ?? "");

  if (!token) return NextResponse.redirect(new URL("/pay", req.url), { status: 302 });

  let invoiceId = "";
  let businessId = "";
  try {
    const v = await verifyPayToken(token);
    invoiceId = v.invoiceId;
    businessId = v.businessId;
  } catch {
    return NextResponse.redirect(new URL("/pay", req.url), { status: 302 });
  }

  const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } });
  if (!invoice) return NextResponse.redirect(new URL("/pay", req.url), { status: 302 });

  await prisma.payment.create({
    data: {
      businessId,
      invoiceId,
      provider: "MANUAL",
      status: "SUCCEEDED",
      amount: invoice.total,
      currency: invoice.currency,
      providerRef: `PUBLIC-DEMO-${Date.now()}`,
      paidAt: new Date(),
    },
  });

  await reconcileInvoicePaidStatus(invoiceId);

  const url = new URL("/pay", req.url);
  url.searchParams.set("token", token);
  return NextResponse.redirect(url, { status: 302 });
}