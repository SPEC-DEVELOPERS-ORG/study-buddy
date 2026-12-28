import { beforeEach, describe, expect, it, vi } from "vitest";
import { HttpError } from "../../../lib/errors";
import type { SessionUser } from "../../../types";

const prismaMock = vi.hoisted(() => ({
  subject: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock("../../../lib/prisma", () => ({
  prisma: prismaMock,
}));

import {
  createSubject,
  deleteSubject,
  listSubjects,
  updateSubject,
} from "../service";
import {
  createSubjectSchema,
  deleteSubjectQuerySchema,
  SUBJECT_NAME_MAX_LENGTH,
  subjectScopeSchema,
} from "../validation";

const studentA: SessionUser = { userId: "student-a", role: "STUDENT" };
const studentB: SessionUser = { userId: "student-b", role: "STUDENT" };
const admin: SessionUser = { userId: "admin-1", role: "ADMIN" };
const youngLearner: SessionUser = { userId: "kid-1", role: "YOUNG_LEARNER" };

describe("subjects validation", () => {
  it("trims valid subject names and rejects empty or oversized names", () => {
    expect(createSubjectSchema.parse({ name: "  Biology  " })).toEqual({ name: "Biology" });
    expect(createSubjectSchema.safeParse({ name: "   " }).success).toBe(false);
    expect(
      createSubjectSchema.safeParse({ name: "a".repeat(SUBJECT_NAME_MAX_LENGTH + 1) }).success,
    ).toBe(false);
  });

  it("defaults scope to mine and parses force query flag", () => {
    expect(subjectScopeSchema.parse(undefined)).toBe("mine");
    expect(subjectScopeSchema.parse("platform")).toBe("platform");
    expect(subjectScopeSchema.safeParse("all").success).toBe(false);
    expect(deleteSubjectQuerySchema.parse({ force: "true" })).toEqual({ force: true });
    expect(deleteSubjectQuerySchema.parse({})).toEqual({ force: false });
  });
});

describe("subjects service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lists caller's personal subjects with material counts", async () => {
    const createdAt = new Date("2026-12-01T10:00:00.000Z");
    prismaMock.subject.findMany.mockResolvedValue([
      {
        id: "sub-1",
        name: "Physics",
        ownerId: studentA.userId,
        createdAt,
        _count: { materials: 3 },
      },
    ]);

    const result = await listSubjects(studentA, "mine");

    expect(prismaMock.subject.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { ownerId: studentA.userId } }),
    );
    expect(result).toEqual([
      {
        id: "sub-1",
        name: "Physics",
        ownerId: studentA.userId,
        materialCount: 3,
        createdAt: createdAt.toISOString(),
      },
    ]);
  });

  it("lists platform subjects using ownerId = null", async () => {
    prismaMock.subject.findMany.mockResolvedValue([]);
    await listSubjects(youngLearner, "platform");

    expect(prismaMock.subject.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { ownerId: null } }),
    );
  });

  it("creates personal subject for STUDENT and platform subject for ADMIN", async () => {
    const createdAt = new Date("2026-12-02T10:00:00.000Z");
    prismaMock.subject.create.mockResolvedValue({
      id: "sub-2",
      name: "Chemistry",
      ownerId: studentA.userId,
      createdAt,
    });

    await createSubject(studentA, { name: "Chemistry" });
    expect(prismaMock.subject.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { name: "Chemistry", ownerId: studentA.userId },
      }),
    );

    prismaMock.subject.create.mockResolvedValue({
      id: "sub-3",
      name: "Math",
      ownerId: null,
      createdAt,
    });

    await createSubject(admin, { name: "Math" });
    expect(prismaMock.subject.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { name: "Math", ownerId: null },
      }),
    );
  });

  it("forbids YOUNG_LEARNER from creating subjects", async () => {
    await expect(createSubject(youngLearner, { name: "Games" })).rejects.toMatchObject({
      status: 403,
      code: "FORBIDDEN",
    });
  });

  it("forbids updating another student's subject and allows ADMIN", async () => {
    const createdAt = new Date("2026-12-02T10:00:00.000Z");
    prismaMock.subject.findUnique.mockResolvedValue({ id: "sub-1", ownerId: studentA.userId });

    await expect(updateSubject(studentB, "sub-1", { name: "Hacked" })).rejects.toMatchObject({
      status: 403,
      code: "FORBIDDEN",
    });

    prismaMock.subject.update.mockResolvedValue({
      id: "sub-1",
      name: "Updated",
      ownerId: studentA.userId,
      createdAt,
    });
    const updated = await updateSubject(admin, "sub-1", { name: "Updated" });
    expect(updated.name).toBe("Updated");
  });

  it("returns 404 when updating or deleting a missing subject", async () => {
    prismaMock.subject.findUnique.mockResolvedValue(null);

    await expect(updateSubject(studentA, "missing", { name: "X" })).rejects.toBeInstanceOf(
      HttpError,
    );
    await expect(deleteSubject(studentA, "missing", false)).rejects.toMatchObject({
      status: 404,
      code: "NOT_FOUND",
    });
  });

  it("returns 409 when deleting a subject with materials unless force=true", async () => {
    prismaMock.subject.findUnique.mockResolvedValue({
      id: "sub-1",
      ownerId: studentA.userId,
      _count: { materials: 2 },
    });

    await expect(deleteSubject(studentA, "sub-1", false)).rejects.toMatchObject({
      status: 409,
      code: "SUBJECT_HAS_MATERIALS",
    });
    expect(prismaMock.subject.delete).not.toHaveBeenCalled();

    prismaMock.subject.delete.mockResolvedValue({ id: "sub-1" });
    const res = await deleteSubject(studentA, "sub-1", true);
    expect(res).toEqual({ deleted: true });
    expect(prismaMock.subject.delete).toHaveBeenCalledWith({ where: { id: "sub-1" } });
  });
});
