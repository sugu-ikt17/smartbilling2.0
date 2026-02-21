import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { assertBusinessMember } from "@/lib/access";

const schema = z.object({
  businessId: z.string(),
  invoiceId: z.string(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = schema.parse(await req.json());

  try {
    await assertBusinessMember(session.user.email, body.businessId);
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Stub link (next batch can implement hosted checkout)
  const payUrl = `${process.env.APP_BASE_URL ?? "http://localhost:3000"}/pay/${body.invoiceId}`;
  return NextResponse.json({ payUrl });
}