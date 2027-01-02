import express, { type NextFunction, type Request, type Response } from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HttpError } from "../../../lib/errors";
import type { Role, SessionUser } from "../../../types";

let currentUser: SessionUser | undefined;

const prismaMock = vi.hoisted(() => ({
  subject: {
    findFirst: vi.fn(),
  },
  material: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    delete: vi.fn(),
  },
}));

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

import { MAX_PDF_BYTES } from "../pdf";
import materialsRoutes from "../routes";

function buildMinimalPdf(text?: string): Buffer {
  const streamContent = text ? `BT\n/F1 12 Tf\n72 720 Td\n(${text}) Tj\nET` : "";
  const objects = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 4 0 R >> >> /MediaBox [0 0 612 792] /Contents 5 0 R >>\nendobj\n",
    "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    `5 0 obj\n<< /Length ${Buffer.byteLength(streamContent, "ascii")} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let body = "%PDF-1.4\n";
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(Buffer.byteLength(body, "ascii"));
    body += obj;
  }

  const xrefOffset = Buffer.byteLength(body, "ascii");
  body += `xref\n0 ${objects.length + 1}\n`;
  body += "0000000000 65535 f \n";
  for (let i = 1; i < offsets.length; i += 1) {
    body += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }

  body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(body, "ascii");
}

function createTestApp() {
  const app = express();
  app.use(express.json());
  app.use("/api/materials", materialsRoutes);
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof HttpError) {
      res.status(err.status).json({ error: { code: err.code, message: err.message } });
      return;
    }
    res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Internal server error" } });
  });
  return app;
}

describe("materials routes", () => {
  const app = createTestApp();

  beforeEach(() => {
    vi.clearAllMocks();
    currentUser = undefined;
  });

  it("returns 401 when unauthenticated and 403 for YOUNG_LEARNER", async () => {
    const unauthRes = await request(app).get("/api/materials");
    expect(unauthRes.status).toBe(401);
    expect(unauthRes.body.error.code).toBe("UNAUTHORIZED");

    currentUser = { userId: "kid-1", role: "YOUNG_LEARNER" };
    const kidRes = await request(app).get("/api/materials");
    expect(kidRes.status).toBe(403);
    expect(kidRes.body.error.code).toBe("FORBIDDEN");
  });

  it("lists materials and treats empty subjectId query param as unfiltered", async () => {
    currentUser = { userId: "student-a", role: "STUDENT" };
    prismaMock.material.findMany.mockResolvedValue([
      {
        id: "mat-1",
        title: "Lecture 1",
        type: "TEXT",
        subjectId: "sub-1",
        createdAt: new Date("2026-12-03T10:00:00.000Z"),
        content: "hello",
      },
    ]);

    const res = await request(app).get("/api/materials?subjectId=");
    expect(res.status).toBe(200);
    expect(res.body.materials[0].charCount).toBe(5);
    expect(prismaMock.material.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { ownerId: "student-a" } }),
    );
  });

  it("creates, reads, returns 404 for unowned material, and deletes", async () => {
    const createdAt = new Date("2026-12-03T10:00:00.000Z");
    currentUser = { userId: "student-a", role: "STUDENT" };

    prismaMock.subject.findFirst.mockResolvedValue({ id: "sub-1" });
    prismaMock.material.create.mockResolvedValue({
      id: "mat-1",
      title: "Notes",
      type: "TEXT",
      language: null,
      content: "Cell structure",
      truncated: false,
      subjectId: "sub-1",
      createdAt,
    });

    const createRes = await request(app).post("/api/materials").send({
      subjectId: "sub-1",
      title: "Notes",
      type: "TEXT",
      content: "Cell structure",
    });
    expect(createRes.status).toBe(201);
    expect(createRes.body.material.id).toBe("mat-1");

    prismaMock.material.findFirst.mockResolvedValueOnce(null);
    const missingRes = await request(app).get("/api/materials/other-id");
    expect(missingRes.status).toBe(404);
    expect(missingRes.body.error.code).toBe("NOT_FOUND");

    prismaMock.material.findFirst.mockResolvedValueOnce({ id: "mat-1" });
    prismaMock.material.delete.mockResolvedValue({ id: "mat-1" });
    const deleteRes = await request(app).delete("/api/materials/mat-1");
    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body).toEqual({ deleted: true });
  });

  it("uploads a valid PDF and handles missing, oversized, and empty-text PDFs", async () => {
    const createdAt = new Date("2026-12-04T10:00:00.000Z");
    currentUser = { userId: "student-a", role: "STUDENT" };

    const missingFileRes = await request(app)
      .post("/api/materials/upload")
      .field("subjectId", "sub-1");
    expect(missingFileRes.status).toBe(400);
    expect(missingFileRes.body.error.code).toBe("VALIDATION_ERROR");

    const tooLargeRes = await request(app)
      .post("/api/materials/upload")
      .field("subjectId", "sub-1")
      .attach("file", Buffer.alloc(MAX_PDF_BYTES + 1), {
        filename: "big.pdf",
        contentType: "application/pdf",
      });
    expect(tooLargeRes.status).toBe(400);
    expect(tooLargeRes.body.error.code).toBe("VALIDATION_ERROR");

    prismaMock.subject.findFirst.mockResolvedValue({ id: "sub-1" });
    const emptyPdfRes = await request(app)
      .post("/api/materials/upload")
      .field("subjectId", "sub-1")
      .attach("file", buildMinimalPdf(), {
        filename: "scan.pdf",
        contentType: "application/pdf",
      });
    expect(emptyPdfRes.status).toBe(422);
    expect(emptyPdfRes.body.error.code).toBe("NO_TEXT_IN_PDF");

    prismaMock.material.create.mockResolvedValue({
      id: "mat-pdf",
      title: "slides",
      content: "Hello StudyBuddy",
      fileName: "slides.pdf",
      truncated: false,
      subjectId: "sub-1",
      createdAt,
    });
    const okRes = await request(app)
      .post("/api/materials/upload")
      .field("subjectId", "sub-1")
      .field("title", "   ")
      .attach("file", buildMinimalPdf("Hello StudyBuddy"), {
        filename: "slides.pdf",
        contentType: "application/pdf",
      });
    expect(okRes.status).toBe(201);
    expect(okRes.body.material.type).toBe("PDF");
    expect(okRes.body.material.fileName).toBe("slides.pdf");
  });

  it("returns 400 VALIDATION_ERROR for malformed multipart uploads without a boundary", async () => {
    currentUser = { userId: "student-a", role: "STUDENT" };

    const res = await request(app)
      .post("/api/materials/upload")
      .set("Content-Type", "multipart/form-data")
      .send("not-valid-multipart-data");

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });
});
