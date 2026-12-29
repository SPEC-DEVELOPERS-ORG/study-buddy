import { Router, type Response } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { prisma } from "../../lib/prisma";
import { HttpError } from "../../lib/errors";
import { requireUser } from "../../middleware/auth";
import { hashPassword, verifyPassword } from "./password";
import { COOKIE_NAME, cookieOptions, SESSION_MAX_AGE, signSession } from "./session";
import { AgeBand } from "../../../generated/prisma/client";
import { requireRole } from "../../middleware/auth";

const router = Router();

const registerFields = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  createdAt: true,
} as const;
const sessionFields = {
  id: true,
  name: true,
  email: true,
  username: true,
  role: true,
  ageBand: true,
  isActive: true,
} as const;

const registerSchema = z.object({
  name: z.string().trim().min(1),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(72),
  role: z.enum(["STUDENT", "PARENT", "TEACHER"]),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().optional(),
  username: z.string().trim().toLowerCase().optional(),
  password: z.string().min(1),
});

const childSchema = z.object({
  name: z.string().trim().min(1),
  username: z.string().trim().toLowerCase().min(3).max(30),
  password: z.string().min(4).max(72),
  ageBand: z.nativeEnum(AgeBand),
});

function parse<T extends z.ZodTypeAny>(schema: T, body: unknown): z.infer<T> {
  const result = schema.safeParse(body);
  if (!result.success) throw new HttpError(400, "VALIDATION_ERROR", "Invalid input");
  return result.data;
}

async function startSession(
  res: Response,
  user: { id: string; role: Parameters<typeof signSession>[0]["role"] },
) {
  const token = await signSession({ userId: user.id, role: user.role });
  res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: SESSION_MAX_AGE });
}

router.post("/register", async (req, res) => {
  const { password, ...data } = parse(registerSchema, req.body);

  if (await prisma.user.findUnique({ where: { email: data.email } })) {
    throw new HttpError(409, "EMAIL_EXISTS", "Email is already registered");
  }

  const user = await prisma.user.create({
    data: { ...data, passwordHash: await hashPassword(password) },
    select: registerFields,
  });

  await startSession(res, user);
  res.status(201).json({ user });
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: { error: { code: "RATE_LIMITED", message: "Too many attempts, try later" } },
});

router.post("/login", loginLimiter, async (req, res) => {
  const { email, username, password } = parse(loginSchema, req.body);
  if (!email && !username) {
    throw new HttpError(400, "VALIDATION_ERROR", "Email or username is required");
  }

  const found = await prisma.user.findUnique({
    where: email ? { email } : { username: username! },
    select: { ...sessionFields, passwordHash: true },
  });

  if (!found || !(await verifyPassword(password, found.passwordHash))) {
    throw new HttpError(401, "INVALID_CREDENTIALS", "Wrong login or password");
  }
  if (!found.isActive) {
    throw new HttpError(403, "ACCOUNT_INACTIVE", "This account is disabled");
  }

  const user = {
    id: found.id,
    name: found.name,
    email: found.email,
    username: found.username,
    role: found.role,
    ageBand: found.ageBand,
    isActive: found.isActive,
  };

  await startSession(res, user);
  res.status(200).json({ user });
});

router.post("/logout", (_req, res) => {
  res.clearCookie(COOKIE_NAME, cookieOptions);
  res.status(200).json({ ok: true });
});

router.get("/me", requireUser, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.userId },
    select: sessionFields,
  });
  if (!user) throw new HttpError(401, "UNAUTHORIZED", "Please log in");
  res.status(200).json({ user });
});

router.post("/children", requireRole("PARENT", "TEACHER"), async (req, res) => {
  const { password, ...data } = parse(childSchema, req.body);

  if (await prisma.user.findUnique({ where: { username: data.username } })) {
    throw new HttpError(409, "USERNAME_EXISTS", "Username is already taken");
  }

  const child = await prisma.user.create({
    data: {
      ...data,
      role: "YOUNG_LEARNER",
      guardianId: req.user!.userId,
      passwordHash: await hashPassword(password),
    },
    select: {
      id: true,
      name: true,
      username: true,
      role: true,
      ageBand: true,
      guardianId: true,
      createdAt: true,
    },
  });

  res.status(201).json({ child });
});

router.get("/children", requireRole("PARENT", "TEACHER"), async (req, res) => {
  const rows = await prisma.user.findMany({
    where: { guardianId: req.user!.userId },
    select: {
      id: true,
      name: true,
      username: true,
      ageBand: true,
      progress: { select: { points: true, level: true, lastActiveDate: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  const children = rows.map(({ progress, ...child }) => ({
    ...child,
    points: progress?.points ?? 0,
    level: progress?.level ?? 1,
    lastActiveDate: progress?.lastActiveDate ?? null,
  }));

  res.status(200).json({ children });
});
export default router;
