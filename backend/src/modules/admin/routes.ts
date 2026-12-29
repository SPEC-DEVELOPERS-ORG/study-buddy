import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma";
import { HttpError } from "../../lib/errors";
import { requireRole } from "../../middleware/auth";

const router = Router();
const PAGE_SIZE = 20;

const roles = z.enum(["STUDENT", "YOUNG_LEARNER", "PARENT", "TEACHER", "ADMIN"]);
const fields = {
  id: true,
  name: true,
  email: true,
  username: true,
  role: true,
  isActive: true,
  createdAt: true,
} as const;

const listSchema = z.object({
  role: roles.optional(),
  q: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
});

const updateSchema = z.object({
  role: roles.optional(),
  isActive: z.boolean().optional(),
});

router.get("/users", requireRole("ADMIN"), async (req, res) => {
  const result = listSchema.safeParse(req.query);
  if (!result.success) throw new HttpError(400, "VALIDATION_ERROR", "Invalid query");
  const { role, q, page } = result.data;

  const where = {
    role,
    OR: q
      ? (["name", "email", "username"] as const).map((key) => ({
          [key]: { contains: q, mode: "insensitive" as const },
        }))
      : undefined,
  };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: fields,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.user.count({ where }),
  ]);

  res.status(200).json({ users, total, page, pageSize: PAGE_SIZE });
});

router.patch("/users/:id", requireRole("ADMIN"), async (req, res) => {
  const result = updateSchema.safeParse(req.body);
  if (!result.success) throw new HttpError(400, "VALIDATION_ERROR", "Invalid input");

  const id = String(req.params.id);
  if (id === req.user!.userId && result.data.isActive === false) {
    throw new HttpError(400, "VALIDATION_ERROR", "You cannot deactivate your own account");
  }

  if (!(await prisma.user.findUnique({ where: { id } }))) {
    throw new HttpError(404, "NOT_FOUND", "User not found");
  }

  const user = await prisma.user.update({ where: { id }, data: result.data, select: fields });
  res.status(200).json({ user });
});

export default router;
