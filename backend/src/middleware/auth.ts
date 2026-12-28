// Placeholder for B1 (Mkiyas): requireUser, requireRole, assertCanViewChild
import type { Request, Response, NextFunction, RequestHandler } from "express";
import type { Role, SessionUser } from "../types";
import { prisma } from "../lib/prisma";
import { HttpError } from "../lib/errors";
import { COOKIE_NAME, verifySession } from "../modules/auth/session";

export async function requireUser(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) throw new Error("No token");

    const session = await verifySession(token);
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { role: true, isActive: true },
    });
    if (!user?.isActive) throw new Error("Inactive");
    req.user = { userId: session.userId, role: user.role };
  } catch {
    res.status(401).json({
      error: { code: "UNAUTHORIZED", message: "Please log in" },
    });
    return;
  }
  next();
}

export function requireRole(...roles: Role[]): RequestHandler {
  return (req, res, next) => {
    requireUser(req, res, () => {
      if (!roles.includes(req.user!.role)) {
        res.status(403).json({
          error: { code: "FORBIDDEN", message: "You do not have access" },
        });
        return;
      }
      next();
    });
  };
}

export async function assertCanViewChild(user: SessionUser, childId: string): Promise<void> {
  if (user.role === "ADMIN" || user.userId === childId) return;

  const child = await prisma.user.findUnique({
    where: { id: childId },
    select: { guardianId: true },
  });

  if (child?.guardianId !== user.userId) {
    throw new HttpError(403, "FORBIDDEN", "You cannot view this child");
  }
}
export {};
