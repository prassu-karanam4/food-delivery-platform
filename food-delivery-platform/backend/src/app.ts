import express, { type Express } from "express";
import { applySecurityMiddleware } from "@/middleware/security";
import { requestLogger } from "@/middleware/requestLogger";
import { apiLimiter } from "@/middleware/rateLimiter";
import { notFoundHandler, errorHandler } from "@/middleware/errorHandler";
import apiRoutes from "@/routes/index";
import webhookRoutes from "@/routes/webhook.routes";
import { isProduction } from "@/config/env";

export function createApp(): Express {
  const app = express();

  if (isProduction) {
    // Required for express-rate-limit / req.ip to read the real client IP
    // from X-Forwarded-For rather than the reverse proxy's own address —
    // this app always sits behind one in production (Docker, a load
    // balancer, or a platform's edge network).
    app.set("trust proxy", 1);
  }

  applySecurityMiddleware(app);
  app.use(requestLogger);

  // Webhooks need raw request bodies for signature verification — must be
  // mounted BEFORE express.json() below, or the body would already be
  // parsed/consumed and signature checks would fail.
  app.use("/webhooks", webhookRoutes);

  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));

  app.get("/health", (_req, res) => res.status(200).json({ status: "ok", uptime: process.uptime() }));

  app.use("/api", apiLimiter, apiRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
