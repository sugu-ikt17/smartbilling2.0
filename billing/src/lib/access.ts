import { prisma } from "@/lib/prisma";

export async function assertBusinessMember(email: string, businessId: string) {
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (!user) throw new Error("USER_NOT_FOUND");

  const member = await prisma.businessMember.findUnique({
    where: { businessId_userId: { businessId, userId: user.id } },
    select: { id: true, role: true },
  });

  if (!member) throw new Error("FORBIDDEN");
  return { userId: user.id, role: member.role };
}