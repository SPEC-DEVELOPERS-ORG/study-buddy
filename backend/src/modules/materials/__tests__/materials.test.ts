import { beforeEach, describe, expect, it, vi } from "vitest";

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

import { getOwnedMaterial } from "../index";
import {
  extractTextFromPdf,
  MAX_PDF_BYTES,
  normalizeExtractedText,
  truncateMaterialContent,
  validatePdfFile,
} from "../pdf";
import {
  createMaterial,
  createPdfMaterial,
  deleteMaterial,
  getMaterialById,
  listMaterials,
} from "../service";
import {
  createMaterialSchema,
  deriveTitleFromFileName,
  MATERIAL_CONTENT_MAX_LENGTH,
  MATERIAL_TITLE_MAX_LENGTH,
  uploadMaterialFieldsSchema,
} from "../validation";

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

describe("materials validation", () => {
  it("enforces title and content limits and rejects whitespace-only content", () => {
    expect(
      createMaterialSchema.parse({
        subjectId: "sub-1",
        title: "  Chapter 1 Notes  ",
        type: "TEXT",
        content: "  Hello world  ",
      }),
    ).toEqual({
      subjectId: "sub-1",
      title: "Chapter 1 Notes",
      type: "TEXT",
      content: "Hello world",
    });

    expect(
      createMaterialSchema.safeParse({
        subjectId: "sub-1",
        title: "a".repeat(MATERIAL_TITLE_MAX_LENGTH + 1),
        type: "TEXT",
        content: "Valid",
      }).success,
    ).toBe(false);

    expect(
      createMaterialSchema.safeParse({
        subjectId: "sub-1",
        title: "Valid",
        type: "TEXT",
        content: "   \n\t  ",
      }).success,
    ).toBe(false);

    expect(
      createMaterialSchema.safeParse({
        subjectId: "sub-1",
        title: "Valid",
        type: "CODE",
        content: "x".repeat(MATERIAL_CONTENT_MAX_LENGTH + 1),
        language: "typescript",
      }).success,
    ).toBe(false);
  });

  it("rejects NUL characters in persisted material text fields", () => {
    expect(
      createMaterialSchema.safeParse({
        subjectId: "sub-1",
        title: "Note\u0000s",
        type: "TEXT",
        content: "Valid",
      }).success,
    ).toBe(false);
    expect(
      createMaterialSchema.safeParse({
        subjectId: "sub-1",
        title: "Valid",
        type: "TEXT",
        content: "Hello\u0000World",
      }).success,
    ).toBe(false);
    expect(
      createMaterialSchema.safeParse({
        subjectId: "sub-1",
        title: "Valid",
        type: "CODE",
        content: "console.log(1);",
        language: "js\u0000",
      }).success,
    ).toBe(false);
    expect(
      uploadMaterialFieldsSchema.safeParse({
        subjectId: "sub-1",
        title: "Slide\u0000Deck",
      }).success,
    ).toBe(false);
  });

  it("derives safe titles from PDF filenames", () => {
    expect(deriveTitleFromFileName("lecture-notes.pdf")).toBe("lecture-notes");
    expect(deriveTitleFromFileName(".pdf")).toBe("Uploaded PDF");
    expect(deriveTitleFromFileName(`${"a".repeat(150)}.pdf`).length).toBe(
      MATERIAL_TITLE_MAX_LENGTH,
    );
  });
});

describe("pdf validation and extraction", () => {
  it("rejects non-PDF mimetypes, empty files, oversized files, and fake PDFs", () => {
    const valid = buildMinimalPdf("Hello");

    expect(() => validatePdfFile(valid, "text/plain")).toThrowError(
      expect.objectContaining({ status: 400, code: "VALIDATION_ERROR" }),
    );
    expect(() => validatePdfFile(Buffer.alloc(0), "application/pdf")).toThrowError(
      expect.objectContaining({ status: 400, code: "VALIDATION_ERROR" }),
    );
    expect(() =>
      validatePdfFile(Buffer.concat([Buffer.from("%PDF-"), Buffer.alloc(MAX_PDF_BYTES)]), "application/pdf"),
    ).toThrowError(expect.objectContaining({ status: 400, code: "VALIDATION_ERROR" }));
    expect(() =>
      validatePdfFile(Buffer.from("MZ-fake-executable-content"), "application/pdf"),
    ).toThrowError(expect.objectContaining({ status: 400, code: "VALIDATION_ERROR" }));
  });

  it("normalizes whitespace and truncates content at 60,000 characters", () => {
    expect(normalizeExtractedText("  Hello   world \r\n\r\n\r\n  Line  2\t ")).toBe(
      "Hello world\n\nLine 2",
    );

    const short = truncateMaterialContent("abc");
    expect(short).toEqual({ content: "abc", truncated: false });

    const long = truncateMaterialContent("x".repeat(MATERIAL_CONTENT_MAX_LENGTH + 50));
    expect(long.truncated).toBe(true);
    expect(long.content.length).toBe(MATERIAL_CONTENT_MAX_LENGTH);
  });

  it("extracts text from a valid PDF buffer", async () => {
    const pdf = buildMinimalPdf("Hello StudyBuddy");
    const result = await extractTextFromPdf(pdf, "application/pdf");

    expect(result.truncated).toBe(false);
    expect(result.content).toContain("Hello StudyBuddy");
  });

  it("returns 422 NO_TEXT_IN_PDF for scanned or empty-text PDFs", async () => {
    const emptyPdf = buildMinimalPdf();
    await expect(extractTextFromPdf(emptyPdf, "application/pdf")).rejects.toMatchObject({
      status: 422,
      code: "NO_TEXT_IN_PDF",
    });
  });
});

describe("materials service and getOwnedMaterial", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns owned material from getOwnedMaterial and throws 404 otherwise", async () => {
    const owned = {
      id: "mat-1",
      title: "Notes",
      type: "TEXT" as const,
      content: "Cell biology",
      subjectId: "sub-1",
    };
    prismaMock.material.findFirst.mockResolvedValueOnce(owned);
    await expect(getOwnedMaterial("student-a", "mat-1")).resolves.toEqual(owned);

    prismaMock.material.findFirst.mockResolvedValueOnce(null);
    await expect(getOwnedMaterial("student-b", "mat-1")).rejects.toMatchObject({
      status: 404,
      code: "NOT_FOUND",
    });
  });

  it("lists materials without full content and includes charCount", async () => {
    const createdAt = new Date("2026-12-03T10:00:00.000Z");
    prismaMock.material.findMany.mockResolvedValue([
      {
        id: "mat-1",
        title: "Summary",
        type: "TEXT",
        subjectId: "sub-1",
        createdAt,
        content: "1234567890",
      },
    ]);

    const items = await listMaterials("student-a", "sub-1");
    expect(items).toEqual([
      {
        id: "mat-1",
        title: "Summary",
        type: "TEXT",
        subjectId: "sub-1",
        createdAt: createdAt.toISOString(),
        charCount: 10,
      },
    ]);
    expect("content" in items[0]).toBe(false);
  });

  it("prevents creating materials under another student's subject", async () => {
    prismaMock.subject.findFirst.mockResolvedValue(null);

    await expect(
      createMaterial("student-a", {
        subjectId: "student-b-subject",
        title: "Note",
        type: "TEXT",
        content: "Hello",
      }),
    ).rejects.toMatchObject({ status: 404, code: "NOT_FOUND" });
  });

  it("clears language for TEXT materials and saves CODE language", async () => {
    const createdAt = new Date("2026-12-03T10:00:00.000Z");
    prismaMock.subject.findFirst.mockResolvedValue({ id: "sub-1" });
    prismaMock.material.create.mockResolvedValue({
      id: "mat-2",
      title: "Note",
      type: "TEXT",
      language: null,
      content: "Hello",
      truncated: false,
      subjectId: "sub-1",
      createdAt,
    });

    await createMaterial("student-a", {
      subjectId: "sub-1",
      title: "Note",
      type: "TEXT",
      content: "Hello",
      language: "python",
    });

    expect(prismaMock.material.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ language: null, truncated: false }),
      }),
    );
  });

  it("saves PDF upload with sanitized filename and extracted text", async () => {
    const createdAt = new Date("2026-12-04T10:00:00.000Z");
    prismaMock.subject.findFirst.mockResolvedValue({ id: "sub-1" });
    prismaMock.material.create.mockResolvedValue({
      id: "mat-pdf",
      title: "chapter-one",
      content: "Hello StudyBuddy",
      fileName: "chapter-one.pdf",
      truncated: false,
      subjectId: "sub-1",
      createdAt,
    });

    const result = await createPdfMaterial("student-a", "sub-1", undefined, {
      originalname: "../../chapter-one.pdf",
      mimetype: "application/pdf",
      buffer: buildMinimalPdf("Hello StudyBuddy"),
    });

    expect(result.fileName).toBe("chapter-one.pdf");
    expect(result.title).toBe("chapter-one");
    expect(result.type).toBe("PDF");
  });

  it("returns 404 when reading or deleting another student's material", async () => {
    prismaMock.material.findFirst.mockResolvedValue(null);

    await expect(getMaterialById("student-b", "mat-1")).rejects.toMatchObject({
      status: 404,
      code: "NOT_FOUND",
    });
    await expect(deleteMaterial("student-b", "mat-1")).rejects.toMatchObject({
      status: 404,
      code: "NOT_FOUND",
    });
  });
});
