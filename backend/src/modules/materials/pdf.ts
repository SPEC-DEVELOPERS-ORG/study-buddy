import { InvalidPDFException, PDFParse, PasswordException } from "pdf-parse";
import { HttpError } from "../../lib/errors";
import { MATERIAL_CONTENT_MAX_LENGTH } from "./validation";

export const MAX_PDF_BYTES = 10 * 1024 * 1024;
const PDF_MAGIC_HEADER = Buffer.from("%PDF-", "ascii");

export interface PdfExtractionResult {
  content: string;
  truncated: boolean;
}

export function validatePdfFile(buffer: Buffer, mimetype: string): void {
  if (mimetype !== "application/pdf") {
    throw new HttpError(400, "VALIDATION_ERROR", "Only application/pdf files are accepted");
  }

  if (buffer.length === 0) {
    throw new HttpError(400, "VALIDATION_ERROR", "Uploaded PDF file is empty");
  }

  if (buffer.length > MAX_PDF_BYTES) {
    throw new HttpError(400, "VALIDATION_ERROR", "PDF file must be 10 MB or smaller");
  }

  const header = buffer.subarray(0, PDF_MAGIC_HEADER.length);
  if (!header.equals(PDF_MAGIC_HEADER)) {
    throw new HttpError(400, "VALIDATION_ERROR", "File is not a valid PDF (missing %PDF- header)");
  }
}

export function normalizeExtractedText(rawText: string): string {
  return rawText
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function truncateMaterialContent(text: string): PdfExtractionResult {
  if (text.length > MATERIAL_CONTENT_MAX_LENGTH) {
    return {
      content: text.slice(0, MATERIAL_CONTENT_MAX_LENGTH),
      truncated: true,
    };
  }

  return {
    content: text,
    truncated: false,
  };
}

export async function extractTextFromPdf(
  buffer: Buffer,
  mimetype: string,
): Promise<PdfExtractionResult> {
  validatePdfFile(buffer, mimetype);

  const parser = new PDFParse({ data: buffer });
  let rawText: string;

  try {
    const result = await parser.getText({ pageJoiner: "\n" });
    rawText = result.text;
  } catch (err) {
    if (err instanceof PasswordException) {
      throw new HttpError(400, "INVALID_PDF", "Password-protected PDFs are not supported");
    }
    if (err instanceof InvalidPDFException) {
      throw new HttpError(400, "INVALID_PDF", "Could not read this PDF file");
    }
    throw new HttpError(400, "INVALID_PDF", "Failed to parse the uploaded PDF file");
  } finally {
    await parser.destroy().catch(() => undefined);
  }

  const normalized = normalizeExtractedText(rawText);
  if (normalized.length === 0) {
    throw new HttpError(
      422,
      "NO_TEXT_IN_PDF",
      "No readable text was found in this PDF. Scanned or image-only PDFs are not supported.",
    );
  }

  return truncateMaterialContent(normalized);
}
