import { NextResponse, type NextRequest } from "next/server";
import type { Role } from "@/types";

const SESSION_COOKIE_NAME = "sb_session";
const DEFAULT_API_URL = "http://localhost:4000";
const REQUEST_TIMEOUT_MS = 3000;

interface MeResponse {
  user?: {
    role?: Role;
  };
}

function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  const base = configured && configured.length > 0 ? configured : DEFAULT_API_URL;
  return base.replace(/\/+$/, "");
}

function getRoleRedirectUrl(role: Role, requestUrl: string): URL {
  switch (role) {
    case "STUDENT":
      return new URL("/student", requestUrl);
    case "YOUNG_LEARNER":
      return new URL("/young", requestUrl);
    case "PARENT":
    case "TEACHER":
      return new URL("/parent-teacher", requestUrl);
    case "ADMIN": {
      const dashboardUrl = process.env.NEXT_PUBLIC_DASHBOARD_URL?.trim();
      if (dashboardUrl) {
        try {
          return new URL(dashboardUrl);
        } catch {
          return new URL("/", requestUrl);
        }
      }
      return new URL("/", requestUrl);
    }
  }
}

function isAreaAllowed(pathname: string, role: Role): boolean {
  if (pathname === "/student" || pathname.startsWith("/student/")) {
    return role === "STUDENT";
  }
  if (pathname === "/young" || pathname.startsWith("/young/")) {
    return role === "YOUNG_LEARNER";
  }
  if (pathname === "/parent-teacher" || pathname.startsWith("/parent-teacher/")) {
    return role === "PARENT" || role === "TEACHER";
  }
  return true;
}

function redirectToLogin(request: NextRequest): NextResponse {
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", request.nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}

/**
 * UX-only route guard (the backend always enforces real authentication and authorization).
 * Checks the session cookie against GET /api/auth/me and redirects visitors to /login
 * or to their own role's area.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME);

  if (!sessionCookie?.value) {
    return redirectToLogin(request);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${getApiBaseUrl()}/api/auth/me`, {
      method: "GET",
      headers: {
        cookie: request.headers.get("cookie") ?? "",
        Accept: "application/json",
      },
      cache: "no-store",
      signal: controller.signal,
    });

    if (response.status === 401 || response.status === 403) {
      return redirectToLogin(request);
    }

    if (!response.ok) {
      return NextResponse.next();
    }

    const data = (await response.json()) as MeResponse;
    const role = data.user?.role;

    if (!role) {
      return redirectToLogin(request);
    }

    if (!isAreaAllowed(pathname, role)) {
      return NextResponse.redirect(getRoleRedirectUrl(role, request.url));
    }

    return NextResponse.next();
  } catch {
    // Allow navigation to proceed if the auth API is temporarily unreachable;
    // the backend still protects every real data request.
    return NextResponse.next();
  } finally {
    clearTimeout(timeoutId);
  }
}

export const config = {
  matcher: [
    "/student",
    "/student/:path*",
    "/young",
    "/young/:path*",
    "/parent-teacher",
    "/parent-teacher/:path*",
  ],
};
