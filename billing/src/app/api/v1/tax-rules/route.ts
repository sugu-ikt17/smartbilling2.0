import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assertBusinessMember } from "@/lib/access";
import { roleAtLeast } from "@/lib/rbac";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const businessId = searchParams.get("businessId");
  if (!businessId) return NextResponse.json({ error: "businessId required" }, { status: 400 });

  const member = await assertBusinessMember(session.user.email, businessId);

  const rules = await prisma.taxRule.findMany({
    where: { businessId },
    orderBy: [{ active: "desc" }, { rate: "desc" }],
  });

  return NextResponse.json({ rules, role: member.role });
}

const patchSchema = z.object({
  businessId: z.string(),
  ruleId: z.string(),
  rate: z.coerce.number().min(0).max(100),
  active: z.coerce.boolean().optional(),
  name: z.string().optional(),
});

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = patchSchema.parse(await req.json());
  const member = await assertBusinessMember(session.user.email, body.businessId);

  if (!roleAtLeast(member.role, "ADMIN")) {
    return NextResponse.json({ error: "Admin required" }, { status: 403 });
  }

  // If activating this rule, deactivate others in same region
  if (body.active === true) {
    const rule = await prisma.taxRule.findUnique({ where: { id: body.ruleId } });
    if (!rule) return NextResponse.json({ error: "Rule not found" }, { status: 404 });

    await prisma.taxRule.updateMany({
      where: { businessId: body.businessId, region: rule.region },
      data: { active: false },
    });
  }

  const updated = await prisma.taxRule.update({
    where: { id: body.ruleId },
    data: {
      rate: body.rate,
      active: body.active ?? undefined,
      name: body.name ?? undefined,
    },
  });

  return NextResponse.json({ rule: updated });
}