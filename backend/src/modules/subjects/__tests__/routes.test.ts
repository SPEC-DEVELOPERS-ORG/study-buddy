import express, { type NextFunction, type Request, type Response } from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HttpError } from "../../../lib/errors";
import type { Role, SessionUser } from "../../../types";

let currentUser: SessionUser | undefined;

const prismaMock = vi.hoisted(() => {
  const mock = {
    $transaction: vi.fn(),
    $queryRaw: vi.fn(),
    subject: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    material: {
      count: vi.fn(),
    },
  };
  mock.$transaction.mockImplementation(async (callback: (tx: typeof mock) => unknown) =>
    callback(mock),
  );
  return mock;
});

vi.mock("../../../lib/prisma", () => ({
  prisma: prismaMock,
}));

vi.mock("../../../middleware/auth", () => ({
  requireUser: (req: Request, res: Response, next: NextFunction) => {
    if (!currentUser) {
      res.status(401).json({
        error: { code: "UNAUTHORIZED", message: "Please log in" },
      });
      return;
    }
    req.user = currentUser;
    next();
  },
  requireRole:
    (...roles: Role[]) =>
    (req: Request, res: Response, next: NextFunction) => {
      if (!currentUser) {
        res.status(401).json({
          error: { code: "UNAUTHORIZED", message: "Please log in" },
        });
        return;
      }
      if (!roles.includes(currentUser.role)) {
        res.status(403).json({
          error: { code: "FORBIDDEN", message: "You do not have access" },
        });
        return;
      }
      req.user = currentUser;
      next();
    },
}));

import subjectsRoutes from "../routes";

function createTestApp() {
  const app = express();
  app.use(express.json());
  app.use("/api/subjects", subjectsRoutes);
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof HttpError) {
      res.status(err.status).json({ error: { code: err.code, message: err.message } });
      return;
    }
    res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Internal server error" } });
  });
  return app;
}

describe("subjects routes", () => {
  const app = createTestApp();

  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.$transaction.mockImplementation(
      async (callback: (tx: typeof prismaMock) => unknown) => callback(prismaMock),
    );
    currentUser = undefined;
  });

  it("returns 401 when unauthenticated", async () => {
    const res = await request(app).get("/api/subjects");
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("UNAUTHORIZED");
  });

  it("allows YOUNG_LEARNER to read platform subjects and lists caller subjects by default", async () => {
    currentUser = { userId: "kid-1", role: "YOUNG_LEARNER" };
    prismaMock.subject.findMany.mockResolvedValue([
      {
        id: "plat-1",
        name: "Reading",
        ownerId: null,
        createdAt: new Date("2026-12-01T10:00:00.000Z"),
        _count: { materials: 0 },
      },
    ]);

    const res = await request(app).get("/api/subjects?scope=platform");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      subjects: [
        {
          id: "plat-1",
          name: "Reading",
          ownerId: null,
          materialCount: 0,
          createdAt: "2026-12-01T10:00:00.000Z",
        },
      ],
    });
  });

  it("returns 400 for an invalid scope query parameter", async () => {
    currentUser = { userId: "student-a", role: "STUDENT" };
    const res = await request(app).get("/api/subjects?scope=invalid");
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("forbids YOUNG_LEARNER from creating subjects", async () => {
    currentUser = { userId: "kid-1", role: "YOUNG_LEARNER" };
    const res = await request(app).post("/api/subjects").send({ name: "Math" });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe("FORBIDDEN");
  });

  it("creates, updates, and deletes subjects with proper status codes", async () => {
    const createdAt = new Date("2026-12-02T10:00:00.000Z");
    currentUser = { userId: "student-a", role: "STUDENT" };

    prismaMock.subject.create.mockResolvedValue({
      id: "sub-1",
      name: "Biology",
      ownerId: "student-a",
      createdAt,
    });
    const createRes = await request(app).post("/api/subjects").send({ name: "  Biology  " });
    expect(createRes.status).toBe(201);
    expect(createRes.body.subject.name).toBe("Biology");

    prismaMock.subject.findUnique.mockResolvedValue({ id: "sub-1", ownerId: "student-a" });
    prismaMock.subject.update.mockResolvedValue({
      id: "sub-1",
      name: "Cell Biology",
      ownerId: "student-a",
      createdAt,
    });
    const patchRes = await request(app).patch("/api/subjects/sub-1").send({ name: "Cell Biology" });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.subject.name).toBe("Cell Biology");

    prismaMock.$queryRaw.mockResolvedValue([{ id: "sub-1", ownerId: "student-a" }]);
    prismaMock.material.count.mockResolvedValue(1);
    const conflictRes = await request(app).delete("/api/subjects/sub-1");
    expect(conflictRes.status).toBe(409);
    expect(conflictRes.body.error.code).toBe("SUBJECT_HAS_MATERIALS");

    prismaMock.subject.delete.mockResolvedValue({ id: "sub-1" });
    const forceRes = await request(app).delete("/api/subjects/sub-1?force=true");
    expect(forceRes.status).toBe(200);
    expect(forceRes.body).toEqual({ deleted: true });
  });

  it("returns 400 when creating a subject with an empty name", async () => {
    currentUser = { userId: "student-a", role: "STUDENT" };
    const res = await request(app).post("/api/subjects").send({ name: "   " });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });
});
