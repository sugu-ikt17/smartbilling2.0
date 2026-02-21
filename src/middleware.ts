import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const USE_API = process.env.NEXT_PUBLIC_USE_API === 'true';

export async function middleware(request: NextRequest) {
  // In localStorage mode, auth is handled client-side
  if (!USE_API) {
    return NextResponse.next();
  }

  // In API mode, check NextAuth session
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET,
  });

  const isAuthPage = request.nextUrl.pathname.startsWith('/login') ||
    request.nextUrl.pathname.startsWith('/signup');

  // If user is not authenticated and trying to access protected pages
  if (!token && !isAuthPage) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('callbackUrl', request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  // If user is authenticated and trying to access auth pages, redirect to dashboard
  if (token && isAuthPage) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/invoices/:path*",
    "/clients/:path*",
    "/payments/:path*",
    "/expenses/:path*",
    "/reports/:path*",
    "/recovery/:path*",
    "/gst/:path*",
    "/settings/:path*",
    "/login",
    "/signup"
  ],
};