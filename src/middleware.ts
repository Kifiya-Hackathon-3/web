import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"

const PORTAL_LOGIN_TO_DASHBOARD: Record<string, string> = {
  "/issuer/login": "/issuer/dashboard",
  "/service-provider/login": "/service-provider/dashboard",
  "/platform-admin/login": "/platform-admin/dashboard",
}

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname

  if (
    path === "/signin" ||
    path === "/sign-in" ||
    path === "/issuer/sign-in"
  ) {
    return NextResponse.redirect(new URL("/", request.url))
  }

  const dashboard = PORTAL_LOGIN_TO_DASHBOARD[path]
  if (dashboard) {
    return NextResponse.redirect(new URL(dashboard, request.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: [
    "/signin",
    "/sign-in",
    "/issuer/sign-in",
    "/issuer/login",
    "/service-provider/login",
    "/platform-admin/login",
  ],
}
