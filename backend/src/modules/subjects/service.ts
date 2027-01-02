import { HttpError } from "../../lib/errors";
import { prisma } from "../../lib/prisma";
import type { SessionUser } from "../../types";
import type {
  CreateSubjectInput,
  SubjectScope,
  UpdateSubjectInput,
} from "./validation";

export interface SubjectListItem {
  id: string;
  name: string;
  ownerId: string | null;
  materialCount: number;
  createdAt: string;
}

export interface SubjectSummary {
  id: string;
  name: string;
  ownerId: string | null;
  createdAt: string;
}

function canManageSubject(user: SessionUser, ownerId: string | null): boolean {
  if (user.role === "ADMIN") {
    return true;
  }
  return user.role === "STUDENT" && ownerId === user.userId;
}

export async function listSubjects(
  user: SessionUser,
  scope: SubjectScope,
): Promise<SubjectListItem[]> {
  const where = scope === "platform" ? { ownerId: null } : { ownerId: user.userId };

  const subjects = await prisma.subject.findMany({
    where,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      ownerId: true,
      createdAt: true,
      _count: {
        select: { materials: true },
      },
    },
  });

  return subjects.map((subject) => ({
    id: subject.id,
    name: subject.name,
    ownerId: subject.ownerId,
    materialCount: subject._count.materials,
    createdAt: subject.createdAt.toISOString(),
  }));
}

export async function createSubject(
  user: SessionUser,
  input: CreateSubjectInput,
): Promise<SubjectSummary> {
  if (user.role !== "STUDENT" && user.role !== "ADMIN") {
    throw new HttpError(403, "FORBIDDEN", "Only students and admins can create subjects");
  }

  const ownerId = user.role === "ADMIN" ? null : user.userId;

  const subject = await prisma.subject.create({
    data: {
      name: input.name,
      ownerId,
    },
    select: {
      id: true,
      name: true,
      ownerId: true,
      createdAt: true,
    },
  });

  return {
    id: subject.id,
    name: subject.name,
    ownerId: subject.ownerId,
    createdAt: subject.createdAt.toISOString(),
  };
}

export async function updateSubject(
  user: SessionUser,
  subjectId: string,
  input: UpdateSubjectInput,
): Promise<SubjectSummary> {
  const existing = await prisma.subject.findUnique({
    where: { id: subjectId },
    select: { id: true, ownerId: true },
  });

  if (!existing) {
    throw new HttpError(404, "NOT_FOUND", "Subject not found");
  }

  if (!canManageSubject(user, existing.ownerId)) {
    throw new HttpError(403, "FORBIDDEN", "You do not have permission to update this subject");
  }

  const updated = await prisma.subject.update({
    where: { id: subjectId },
    data: { name: input.name },
    select: {
      id: true,
      name: true,
      ownerId: true,
      createdAt: true,
    },
  });

  return {
    id: updated.id,
    name: updated.name,
    ownerId: updated.ownerId,
    createdAt: updated.createdAt.toISOString(),
  };
}

export async function deleteSubject(
  user: SessionUser,
  subjectId: string,
  force: boolean,
): Promise<{ deleted: true }> {
  await prisma.$transaction(async (tx) => {
    // Lock the subject row so concurrent material inserts wait before FK validation.
    const rows = await tx.$queryRaw<Array<{ id: string; ownerId: string | null }>>`
      SELECT id, "ownerId" FROM "Subject" WHERE id = ${subjectId} FOR UPDATE
    `;
    const existing = rows[0];

    if (!existing) {
      throw new HttpError(404, "NOT_FOUND", "Subject not found");
    }

    if (!canManageSubject(user, existing.ownerId)) {
      throw new HttpError(403, "FORBIDDEN", "You do not have permission to delete this subject");
    }

    const materialCount = await tx.material.count({ where: { subjectId } });
    if (materialCount > 0 && !force) {
      throw new HttpError(
        409,
        "SUBJECT_HAS_MATERIALS",
        "Subject still contains materials. Pass force=true to delete it and its materials.",
      );
    }

    await tx.subject.delete({ where: { id: subjectId } });
  });

  return { deleted: true };
}
