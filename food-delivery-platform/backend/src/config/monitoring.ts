import { logger } from "@/config/logger";

/**
 * Error monitoring is architected around an optional SENTRY_DSN env var
 * rather than a hard dependency — this backend runs correctly with just
 * Winston's file/console logging (see config/logger.ts) if no DSN is set,
 * matching every other optional integration in this app (Firebase,
 * Razorpay, Stripe). Wiring the actual @sentry/node SDK is one function
 * body away from here once a real DSN exists; deliberately not adding
 * the dependency itself without a DSN to test against, for the same
 * reason Phase 8 didn't fake gateway calls.
 */
export const isErrorMonitoringConfigured = Boolean(process.env.SENTRY_DSN);

export function captureException(error: unknown, context?: Record<string, unknown>): void {
  if (isErrorMonitoringConfigured) {
    // sentry.captureException(error, { extra: context }) — swap in once @sentry/node is installed.
    logger.error(`[monitored] ${error instanceof Error ? error.stack : String(error)}`, context);
    return;
  }
  logger.error(error instanceof Error ? error.stack ?? error.message : String(error), context);
}

export function captureMessage(message: string, level: "info" | "warning" | "error" = "info"): void {
  if (isErrorMonitoringConfigured) {
    logger.log(level === "warning" ? "warn" : level, `[monitored] ${message}`);
    return;
  }
  logger.log(level === "warning" ? "warn" : level, message);
}

if (!isErrorMonitoringConfigured) {
  logger.warn("SENTRY_DSN not set — errors are logged locally only (see logs/error.log in production)");
}
