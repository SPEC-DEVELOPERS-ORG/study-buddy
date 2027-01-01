import { ApiError, apiFetch } from "../../lib/api";
import {
  mockGetMe,
  mockLogin,
  mockLogout,
  mockRegister,
  type AuthUser,
} from "../../mocks/auth";
import type { Role } from "../../types";

/** Toggle to `true` only for isolated UI development without the backend. */
export const USE_MOCKS = false;

export type RegisterRole = "STUDENT" | "PARENT" | "TEACHER";

export interface LoginInput {
  email?: string;
  username?: string;
  password: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: RegisterRole;
}

export type { AuthUser };

export async function login(input: LoginInput): Promise<{ user: AuthUser }> {
  if (USE_MOCKS) {
    try {
      return await mockLogin(input);
    } catch (error) {
      throw new ApiError(
        401,
        "INVALID_CREDENTIALS",
        error instanceof Error ? error.message : "Wrong login or password",
      );
    }
  }

  return apiFetch<{ user: AuthUser }>("/api/auth/login", {
    method: "POST",
    json: input,
  });
}

export async function register(input: RegisterInput): Promise<{ user: AuthUser }> {
  if (USE_MOCKS) {
    try {
      return await mockRegister(input);
    } catch (error) {
      throw new ApiError(
        409,
        "EMAIL_EXISTS",
        error instanceof Error ? error.message : "Email is already registered",
      );
    }
  }

  return apiFetch<{ user: AuthUser }>("/api/auth/register", {
    method: "POST",
    json: input,
  });
}

export async function logout(): Promise<{ ok: true }> {
  if (USE_MOCKS) {
    return mockLogout();
  }

  return apiFetch<{ ok: true }>("/api/auth/logout", {
    method: "POST",
  });
}

export async function getMe(): Promise<{ user: AuthUser }> {
  if (USE_MOCKS) {
    return mockGetMe();
  }

  return apiFetch<{ user: AuthUser }>("/api/auth/me", {
    method: "GET",
  });
}

export interface RoleDestination {
  href: string;
  external: boolean;
}

export function getHomePathForRole(role: Role): RoleDestination {
  switch (role) {
    case "STUDENT":
      return { href: "/student", external: false };
    case "YOUNG_LEARNER":
      return { href: "/young", external: false };
    case "PARENT":
    case "TEACHER":
      return { href: "/parent-teacher", external: false };
    case "ADMIN":
      return {
        href: process.env.NEXT_PUBLIC_DASHBOARD_URL?.trim() || "http://localhost:3001",
        external: true,
      };
  }
}

export function isPathAllowedForRole(pathname: string, role: Role): boolean {
  if (pathname === "/student" || pathname.startsWith("/student/")) {
    return role === "STUDENT";
  }
  if (pathname === "/young" || pathname.startsWith("/young/")) {
    return role === "YOUNG_LEARNER";
  }
  if (pathname === "/parent-teacher" || pathname.startsWith("/parent-teacher/")) {
    return role === "PARENT" || role === "TEACHER";
  }
  return false;
}

export function resolvePostAuthTarget(
  role: Role,
  nextPath?: string | null,
): { url: string; external: boolean } {
  const home = getHomePathForRole(role);
  if (home.external) {
    return { url: home.href, external: true };
  }

  if (
    nextPath &&
    nextPath.startsWith("/") &&
    !nextPath.startsWith("//") &&
    isPathAllowedForRole(nextPath, role)
  ) {
    return { url: nextPath, external: false };
  }

  return { url: home.href, external: false };
}
