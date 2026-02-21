import { SignJWT, jwtVerify } from "jose";

const secret = new TextEncoder().encode(process.env.NEXTAUTH_SECRET ?? "dev-secret");

export async function createPayToken(payload: { invoiceId: string; businessId: string }) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

export async function verifyPayToken(token: string) {
  const { payload } = await jwtVerify(token, secret);
  const invoiceId = String(payload.invoiceId ?? "");
  const businessId = String(payload.businessId ?? "");
  if (!invoiceId || !businessId) throw new Error("INVALID_TOKEN");
  return { invoiceId, businessId };
}