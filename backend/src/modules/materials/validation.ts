import { z } from "zod";

export const MATERIAL_TITLE_MAX_LENGTH = 120;
export const MATERIAL_CONTENT_MAX_LENGTH = 60_000;
export const MATERIAL_LANGUAGE_MAX_LENGTH = 40;

export const materialIdParamSchema = z.object({
  id: z.string().trim().min(1, "Material ID is required"),
});

export const listMaterialsQuerySchema = z.object({
  subjectId: z.string().trim().min(1).optional(),
});

export const createMaterialSchema = z.object({
  subjectId: z.string().trim().min(1, "Subject ID is required"),
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(MATERIAL_TITLE_MAX_LENGTH, `Title must be at most ${MATERIAL_TITLE_MAX_LENGTH} characters`)
    .refine((value) => !value.includes("\u0000"), "Title cannot contain NUL characters"),
  type: z.enum(["TEXT", "CODE"]),
  content: z
    .string()
    .trim()
    .min(1, "Content cannot be empty")
    .max(
      MATERIAL_CONTENT_MAX_LENGTH,
      `Content must be at most ${MATERIAL_CONTENT_MAX_LENGTH} characters`,
    )
    .refine((value) => !value.includes("\u0000"), "Content cannot contain NUL characters"),
  language: z
    .string()
    .trim()
    .min(1)
    .max(
      MATERIAL_LANGUAGE_MAX_LENGTH,
      `Language must be at most ${MATERIAL_LANGUAGE_MAX_LENGTH} characters`,
    )
    .refine((value) => !value.includes("\u0000"), "Language cannot contain NUL characters")
    .optional(),
});

export const uploadMaterialFieldsSchema = z.object({
  subjectId: z.string().trim().min(1, "Subject ID is required"),
  title: z
    .string()
    .trim()
    .min(1, "Title cannot be empty")
    .max(MATERIAL_TITLE_MAX_LENGTH, `Title must be at most ${MATERIAL_TITLE_MAX_LENGTH} characters`)
    .refine((value) => !value.includes("\u0000"), "Title cannot contain NUL characters")
    .optional(),
});

export function deriveTitleFromFileName(fileName: string): string {
  const withoutExtension = fileName.replace(/\.pdf$/i, "").trim();
  const base = withoutExtension.length > 0 ? withoutExtension : "Uploaded PDF";
  return base.slice(0, MATERIAL_TITLE_MAX_LENGTH);
}

export type CreateMaterialInput = z.infer<typeof createMaterialSchema>;
export type UploadMaterialFields = z.infer<typeof uploadMaterialFieldsSchema>;
