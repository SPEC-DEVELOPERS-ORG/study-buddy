import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { env } from "./config/env";
import { HttpError } from "./lib/errors";
import authRoutes from "./modules/auth/routes";
import adminRoutes from "./modules/admin/routes";
import subjectsRoutes from "./modules/subjects/routes";
import materialsRoutes from "./modules/materials/routes";
import aiRoutes from "./modules/ai/routes";
import generationsRoutes from "./modules/generations/routes";
import youngRoutes from "./modules/young/routes";

export const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGINS,
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req: Request, res: Response) => {
  res.status(200).json({ ok: true, service: "studybuddy-backend" });
});

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/subjects", subjectsRoutes);
app.use("/api/materials", materialsRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/generations", generationsRoutes);
app.use("/api/young", youngRoutes);

app.use((_req: Request, res: Response) => {
  res.status(404).json({
    error: { code: "NOT_FOUND", message: "Route not found" },
  });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({
      error: { code: err.code, message: err.message },
    });
    return;
  }

  console.error("Unhandled error:", err);
  res.status(500).json({
    error: { code: "INTERNAL_ERROR", message: "Internal server error" },
  });
});
