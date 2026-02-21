import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export default auth((req) => {
  const isAuthed = !!req.auth;
  const { pathname } = req.nextUrl;

  const protectedPaths = [
    "/dashboard",
    "/invoices",
    "/payments",
    "/expenses",
    "/reports",
    "/recovery",
    "/gst",
    "/settings",
  ];

  const needsAuth = protectedPaths.some((p) => pathname === p || pathname.startsWith(p + "/"));

  if (needsAuth && !isAuthed) {
    const url = new URL("/login", req.nextUrl.origin);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/dashboard/:path*", "/invoices/:path*", "/payments/:path*", "/expenses/:path*", "/reports/:path*", "/recovery/:path*", "/gst/:path*", "/settings/:path*"],
};