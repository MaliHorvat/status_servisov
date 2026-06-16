import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_COOKIE_NAME } from "@/lib/constants";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isDashboard = pathname.startsWith("/dashboard");
  const isLoginPage = pathname === "/dashboard/prijava";
  const isProtectedApi =
    pathname.startsWith("/api/repairs") || pathname === "/api/send-sms";

  if (!isDashboard && !isProtectedApi) {
    return NextResponse.next();
  }

  const session = request.cookies.get(ADMIN_COOKIE_NAME);
  const isAuthenticated = session?.value === process.env.ADMIN_SECRET;

  if (isLoginPage) {
    if (isAuthenticated) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  if (!isAuthenticated) {
    if (isProtectedApi) {
      return NextResponse.json({ error: "Neavtoriziran dostop" }, { status: 401 });
    }
    const loginUrl = new URL("/dashboard/prijava", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/api/repairs",
    "/api/repairs/:path*",
    "/api/send-sms",
  ],
};
