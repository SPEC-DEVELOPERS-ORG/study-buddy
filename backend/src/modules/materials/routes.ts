import {
  Router,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import multer from "multer";
import type { z } from "zod";
import { HttpError } from "../../lib/errors";
import { requireRole } from "../../middleware/auth";
import { MAX_PDF_BYTES } from "./pdf";
import {
  createMaterial,
  createPdfMaterial,
  deleteMaterial,
  getMaterialById,
  listMaterials,
} from "./service";
import {
  createMaterialSchema,
  listMaterialsQuerySchema,
  materialIdParamSchema,
  uploadMaterialFieldsSchema,
} from "./validation";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_PDF_BYTES,
    files: 1,
  },
});

function formatZodError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Invalid request payload";
}

function getAuthenticatedUserId(req: Request): string {
  if (!req.user) {
    throw new HttpError(401, "UNAUTHORIZED", "Please log in");
  }
  return req.user.userId;
}

const MULTIPART_PARSE_ERROR_MESSAGES = new Set([
  "Malformed part header",
  "Unexpected end of form",
  "Unexpected end of file",
]);

function isMultipartParseError(err: unknown): err is Error {
  if (!(err instanceof Error)) {
    return false;
  }
  return (
    err.message.startsWith("Multipart:") ||
    MULTIPART_PARSE_ERROR_MESSAGES.has(err.message)
  );
}

function handlePdfUpload(req: Request, res: Response, next: NextFunction): void {
  upload.single("file")(req, res, (err: unknown) => {
    if (!err) {
      next();
      return;
    }

    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        next(new HttpError(400, "VALIDATION_ERROR", "PDF file must be 10 MB or smaller"));
        return;
      }
      next(new HttpError(400, "VALIDATION_ERROR", err.message));
      return;
    }

    if (isMultipartParseError(err)) {
      next(new HttpError(400, "VALIDATION_ERROR", "Malformed multipart upload request"));
      return;
    }

    next(err);
  });
}

router.use(requireRole("STUDENT"));

router.get("/", async (req: Request, res: Response) => {
  const userId = getAuthenticatedUserId(req);
  const rawSubjectId =
    typeof req.query.subjectId === "string" && req.query.subjectId.trim() === ""
      ? undefined
      : req.query.subjectId;

  const parsedQuery = listMaterialsQuerySchema.safeParse({ subjectId: rawSubjectId });
  if (!parsedQuery.success) {
    throw new HttpError(400, "VALIDATION_ERROR", formatZodError(parsedQuery.error));
  }

  const materials = await listMaterials(userId, parsedQuery.data.subjectId);
  res.status(200).json({ materials });
});

router.post("/", async (req: Request, res: Response) => {
  const userId = getAuthenticatedUserId(req);
  const parsedBody = createMaterialSchema.safeParse(req.body);
  if (!parsedBody.success) {
    throw new HttpError(400, "VALIDATION_ERROR", formatZodError(parsedBody.error));
  }

  const material = await createMaterial(userId, parsedBody.data);
  res.status(201).json({ material });
});

router.post("/upload", handlePdfUpload, async (req: Request, res: Response) => {
  const userId = getAuthenticatedUserId(req);
  if (!req.file) {
    throw new HttpError(400, "VALIDATION_ERROR", "PDF file is required");
  }

  const rawTitle =
    typeof req.body?.title === "string" && req.body.title.trim() === ""
      ? undefined
      : req.body?.title;

  const parsedFields = uploadMaterialFieldsSchema.safeParse({
    subjectId: req.body?.subjectId,
    title: rawTitle,
  });
  if (!parsedFields.success) {
    throw new HttpError(400, "VALIDATION_ERROR", formatZodError(parsedFields.error));
  }

  const material = await createPdfMaterial(
    userId,
    parsedFields.data.subjectId,
    parsedFields.data.title,
    req.file,
  );
  res.status(201).json({ material });
});

router.get("/:id", async (req: Request, res: Response) => {
  const userId = getAuthenticatedUserId(req);
  const parsedParams = materialIdParamSchema.safeParse(req.params);
  if (!parsedParams.success) {
    throw new HttpError(400, "VALIDATION_ERROR", formatZodError(parsedParams.error));
  }

  const material = await getMaterialById(userId, parsedParams.data.id);
  res.status(200).json({ material });
});

router.delete("/:id", async (req: Request, res: Response) => {
  const userId = getAuthenticatedUserId(req);
  const parsedParams = materialIdParamSchema.safeParse(req.params);
  if (!parsedParams.success) {
    throw new HttpError(400, "VALIDATION_ERROR", formatZodError(parsedParams.error));
  }

  const result = await deleteMaterial(userId, parsedParams.data.id);
  res.status(200).json(result);
});

export default router;
