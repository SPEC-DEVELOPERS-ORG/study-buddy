import path from "node:path";
import { HttpError } from "../../lib/errors";
import { prisma } from "../../lib/prisma";
import type { MaterialType } from "../../types";
import { extractTextFromPdf } from "./pdf";
import {
  deriveTitleFromFileName,
  type CreateMaterialInput,
} from "./validation";

export interface MaterialListItem {
  id: string;
  title: string;
  type: MaterialType;
  subjectId: string;
  createdAt: string;
  charCount: number;
}

export interface MaterialDetail {
  id: string;
  title: string;
  type: MaterialType;
  language: string | null;
  content: string;
  fileName: string | null;
  truncated: boolean;
  subjectId: string;
  createdAt: string;
}

export interface CreatedMaterial {
  id: string;
  title: string;
  type: MaterialType;
  language: string | null;
  content: string;
  truncated: boolean;
  subjectId: string;
  createdAt: string;
}

export interface CreatedPdfMaterial {
  id: string;
  title: string;
  type: "PDF";
  content: string;
  fileName: string;
  truncated: boolean;
  subjectId: string;
  createdAt: string;
}

export interface UploadedPdfFile {
  originalname: string;
  mimetype: string;
  buffer: Buffer;
}

async function assertOwnedSubject(userId: string, subjectId: string): Promise<void> {
  const subject = await prisma.subject.findFirst({
    where: { id: subjectId, ownerId: userId },
    select: { id: true },
  });

  if (!subject) {
    throw new HttpError(404, "NOT_FOUND", "Subject not found");
  }
}

export async function listMaterials(
  userId: string,
  subjectId?: string,
): Promise<MaterialListItem[]> {
  const materials = await prisma.material.findMany({
    where: {
      ownerId: userId,
      ...(subjectId ? { subjectId } : {}),
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      type: true,
      subjectId: true,
      createdAt: true,
      content: true,
    },
  });

  return materials.map((material) => ({
    id: material.id,
    title: material.title,
    type: material.type,
    subjectId: material.subjectId,
    createdAt: material.createdAt.toISOString(),
    charCount: material.content.length,
  }));
}

export async function getMaterialById(
  userId: string,
  materialId: string,
): Promise<MaterialDetail> {
  const material = await prisma.material.findFirst({
    where: { id: materialId, ownerId: userId },
    select: {
      id: true,
      title: true,
      type: true,
      language: true,
      content: true,
      fileName: true,
      truncated: true,
      subjectId: true,
      createdAt: true,
    },
  });

  if (!material) {
    throw new HttpError(404, "NOT_FOUND", "Material not found");
  }

  return {
    id: material.id,
    title: material.title,
    type: material.type,
    language: material.language,
    content: material.content,
    fileName: material.fileName,
    truncated: material.truncated,
    subjectId: material.subjectId,
    createdAt: material.createdAt.toISOString(),
  };
}

export async function createMaterial(
  userId: string,
  input: CreateMaterialInput,
): Promise<CreatedMaterial> {
  await assertOwnedSubject(userId, input.subjectId);

  const material = await prisma.material.create({
    data: {
      ownerId: userId,
      subjectId: input.subjectId,
      title: input.title,
      type: input.type,
      language: input.type === "CODE" ? (input.language ?? null) : null,
      content: input.content,
      truncated: false,
    },
    select: {
      id: true,
      title: true,
      type: true,
      language: true,
      content: true,
      truncated: true,
      subjectId: true,
      createdAt: true,
    },
  });

  return {
    id: material.id,
    title: material.title,
    type: material.type,
    language: material.language,
    content: material.content,
    truncated: material.truncated,
    subjectId: material.subjectId,
    createdAt: material.createdAt.toISOString(),
  };
}

export async function createPdfMaterial(
  userId: string,
  subjectId: string,
  title: string | undefined,
  file: UploadedPdfFile,
): Promise<CreatedPdfMaterial> {
  await assertOwnedSubject(userId, subjectId);

  const { content, truncated } = await extractTextFromPdf(file.buffer, file.mimetype);
  const safeFileName = path.basename(file.originalname || "document.pdf");
  const resolvedTitle = title ?? deriveTitleFromFileName(safeFileName);

  const material = await prisma.material.create({
    data: {
      ownerId: userId,
      subjectId,
      title: resolvedTitle,
      type: "PDF",
      content,
      fileName: safeFileName,
      truncated,
    },
    select: {
      id: true,
      title: true,
      content: true,
      fileName: true,
      truncated: true,
      subjectId: true,
      createdAt: true,
    },
  });

  return {
    id: material.id,
    title: material.title,
    type: "PDF",
    content: material.content,
    fileName: material.fileName ?? safeFileName,
    truncated: material.truncated,
    subjectId: material.subjectId,
    createdAt: material.createdAt.toISOString(),
  };
}

export async function deleteMaterial(
  userId: string,
  materialId: string,
): Promise<{ deleted: true }> {
  const existing = await prisma.material.findFirst({
    where: { id: materialId, ownerId: userId },
    select: { id: true },
  });

  if (!existing) {
    throw new HttpError(404, "NOT_FOUND", "Material not found");
  }

  await prisma.material.delete({ where: { id: existing.id } });

  return { deleted: true };
}
