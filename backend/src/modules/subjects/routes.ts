import { Router, type Request, type Response } from "express";
import type { z } from "zod";
import { HttpError } from "../../lib/errors";
import { requireRole, requireUser } from "../../middleware/auth";
import {
  createSubject,
  deleteSubject,
  listSubjects,
  updateSubject,
} from "./service";
import {
  createSubjectSchema,
  deleteSubjectQuerySchema,
  subjectIdParamSchema,
  subjectScopeSchema,
  updateSubjectSchema,
} from "./validation";

const router = Router();

function formatZodError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Invalid request payload";
}

function getAuthenticatedUser(req: Request) {
  if (!req.user) {
    throw new HttpError(401, "UNAUTHORIZED", "Please log in");
  }
  return req.user;
}

router.get("/", requireUser, async (req: Request, res: Response) => {
  const user = getAuthenticatedUser(req);
  const parsedScope = subjectScopeSchema.safeParse(req.query.scope);
  if (!parsedScope.success) {
    throw new HttpError(400, "VALIDATION_ERROR", formatZodError(parsedScope.error));
  }

  const subjects = await listSubjects(user, parsedScope.data);
  res.status(200).json({ subjects });
});

router.post("/", requireRole("STUDENT", "ADMIN"), async (req: Request, res: Response) => {
  const user = getAuthenticatedUser(req);
  const parsedBody = createSubjectSchema.safeParse(req.body);
  if (!parsedBody.success) {
    throw new HttpError(400, "VALIDATION_ERROR", formatZodError(parsedBody.error));
  }

  const subject = await createSubject(user, parsedBody.data);
  res.status(201).json({ subject });
});

router.patch("/:id", requireRole("STUDENT", "ADMIN"), async (req: Request, res: Response) => {
  const user = getAuthenticatedUser(req);
  const parsedParams = subjectIdParamSchema.safeParse(req.params);
  if (!parsedParams.success) {
    throw new HttpError(400, "VALIDATION_ERROR", formatZodError(parsedParams.error));
  }

  const parsedBody = updateSubjectSchema.safeParse(req.body);
  if (!parsedBody.success) {
    throw new HttpError(400, "VALIDATION_ERROR", formatZodError(parsedBody.error));
  }

  const subject = await updateSubject(user, parsedParams.data.id, parsedBody.data);
  res.status(200).json({ subject });
});

router.delete("/:id", requireRole("STUDENT", "ADMIN"), async (req: Request, res: Response) => {
  const user = getAuthenticatedUser(req);
  const parsedParams = subjectIdParamSchema.safeParse(req.params);
  if (!parsedParams.success) {
    throw new HttpError(400, "VALIDATION_ERROR", formatZodError(parsedParams.error));
  }

  const parsedQuery = deleteSubjectQuerySchema.safeParse(req.query);
  if (!parsedQuery.success) {
    throw new HttpError(400, "VALIDATION_ERROR", formatZodError(parsedQuery.error));
  }

  const result = await deleteSubject(user, parsedParams.data.id, parsedQuery.data.force);
  res.status(200).json(result);
});

export default router;
