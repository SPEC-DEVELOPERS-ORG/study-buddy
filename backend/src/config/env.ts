import "dotenv/config";
import { z } from "zod";

const isTest = process.env.NODE_ENV === "test";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: isTest
    ? z.string().default("postgresql://localhost:5432/studybuddy_test")
    : z.string().min(1, "DATABASE_URL is required"),
  AUTH_SECRET: isTest
    ? z.string().default("test-auth-secret-minimum-16-chars")
    : z.string().min(16, "AUTH_SECRET must be at least 16 characters"),
  GEMINI_API_KEY: z.string().default(""),
  GEMINI_MODEL: z.string().default("gemini-2.5-flash"),
  AI_MOCK: z
    .enum(["true", "false"])
    .default("true")
    .transform((val) => val === "true"),
  CORS_ORIGINS: z
    .string()
    .default("http://localhost:3000,http://localhost:3001")
    .transform((val) =>
      val
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    ),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment configuration:", parsed.error.flatten().fieldErrors);
  throw new Error("Invalid environment variables");
}

export const env = parsed.data;
