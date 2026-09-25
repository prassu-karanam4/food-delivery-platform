import type { Express } from "express";
import helmet from "helmet";
import mongoSanitize from "express-mongo-sanitize";
import hpp from "hpp";
import cors from "cors";
import compression from "compression";
import { env } from "@/config/env";

/** Applies the baseline security middleware stack to the app. Call once, early, in app.ts. */
export function applySecurityMiddleware(app: Express) {
  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_URL,
      credentials: true,
    })
  );
  app.use(compression());

  // Strips any keys starting with '$' or containing '.' from req.body/query/params to prevent NoSQL injection.
  app.use(mongoSanitize());

  // Prevents HTTP Parameter Pollution (e.g. ?status=a&status=b resolving unpredictably).
  app.use(hpp());

  app.disable("x-powered-by");
}
