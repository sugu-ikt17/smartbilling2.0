import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import bcrypt from "bcryptjs";

const schema = z.object({
  businessName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  gstVatNumber: z.string().optional().nullable(),
  region: z.string().min(2),
  currency: z.string().min(3),
});

export async function POST(req: Request) {
  const body = schema.parse(await req.json());

  const exists = await prisma.user.findUnique({ where: { email: body.email } });
  if (exists) return NextResponse.json({ error: "Email already in use" }, { status: 409 });

  const passwordHash = await bcrypt.hash(body.password, 10);

  const user = await prisma.user.create({
    data: {
      email: body.email,
      passwordHash,
      role: "OWNER",
    },
    select: { id: true, email: true },
  });

  const business = await prisma.business.create({
    data: {
      name: body.businessName,
      gstVatNumber: body.gstVatNumber ?? null,
      region: body.region,
      currency: body.currency,
      members: { create: { userId: user.id, role: "OWNER" } },
      taxRules: {
        create: {
          region: body.region,
          name: body.region === "IN" ? "GST" : "VAT",
          rate: body.region === "IN" ? 18 : body.region === "EU" ? 20 : 0,
          active: true,
        },
      },
    },
    select: { id: true },
  });

  return NextResponse.json({ ok: true, userId: user.id, businessId: business.id }, { status: 201 });
}