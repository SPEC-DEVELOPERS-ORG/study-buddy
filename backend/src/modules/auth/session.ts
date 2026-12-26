import { SignJWT, jwtVerify } from "jose";
import type { CookieOptions } from "express";
import type { SessionUser } from "../../types";

export const COOKIE_NAME = "sb_session";

export const cookieOptions: CookieOptions = {
  httpOnly: true, // browser JS can't read it
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export const SESSION_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // ms

function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is missing");
  return new TextEncoder().encode(secret);
}

export function signSession(user: SessionUser): Promise<string> {
  return new SignJWT({ userId: user.userId, role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());
}

export async function verifySession(token: string): Promise<SessionUser> {
  const { payload } = await jwtVerify(token, getSecret(), {
    algorithms: ["HS256"],
  });
  return {
    userId: payload.userId as SessionUser["userId"],
    role: payload.role as SessionUser["role"],
  };
}
