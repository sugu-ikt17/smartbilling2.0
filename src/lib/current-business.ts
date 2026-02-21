import { prisma } from "@/lib/prisma";

export async function getCurrentBusinessIdByEmail(email: string) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });
  if (!user) return null;

  const membership = await prisma.businessMember.findFirst({
    where: { userId: user.id },
    select: { businessId: true },
    orderBy: { role: "asc" }, // OWNER will typically come first depending on enum order; ok for demo
  });

  return membership?.businessId ?? null;
}