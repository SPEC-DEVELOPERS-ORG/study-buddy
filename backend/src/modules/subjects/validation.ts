import { z } from "zod";

export const SUBJECT_NAME_MAX_LENGTH = 80;

export const subjectScopeSchema = z.enum(["mine", "platform"]).default("mine");

export const createSubjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Subject name is required")
    .max(SUBJECT_NAME_MAX_LENGTH, `Subject name must be at most ${SUBJECT_NAME_MAX_LENGTH} characters`)
    .refine((value) => !value.includes("\u0000"), "Subject name cannot contain NUL characters"),
});

export const updateSubjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Subject name is required")
    .max(SUBJECT_NAME_MAX_LENGTH, `Subject name must be at most ${SUBJECT_NAME_MAX_LENGTH} characters`)
    .refine((value) => !value.includes("\u0000"), "Subject name cannot contain NUL characters"),
});

export const subjectIdParamSchema = z.object({
  id: z.string().trim().min(1, "Subject ID is required"),
});

export const deleteSubjectQuerySchema = z.object({
  force: z
    .enum(["true", "false"])
    .optional()
    .transform((value) => value === "true"),
});

export type SubjectScope = z.infer<typeof subjectScopeSchema>;
export type CreateSubjectInput = z.infer<typeof createSubjectSchema>;
export type UpdateSubjectInput = z.infer<typeof updateSubjectSchema>;
