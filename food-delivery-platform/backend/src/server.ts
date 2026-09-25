import http from "http";
import { createApp } from "@/app";
import { env } from "@/config/env";
import { connectDatabase, disconnectDatabase } from "@/config/db";
import { connectRedis, redis } from "@/config/redis";
import { initSocketServer } from "@/config/socket";
import { logger } from "@/config/logger";
import { captureException } from "@/config/monitoring";

// A crash outside any Express request (a bad Promise chain in a background
// task, a corrupted module state) would otherwise just kill the process
// with no record beyond stderr — route these through the same monitoring
// path as request errors before exiting.
process.on("uncaughtException", (err) => {
  captureException(err, { source: "uncaughtException" });
  logger.error("Uncaught exception — shutting down");
  process.exit(1);
});

process.on("unhandledRejection", (reason) => {
  captureException(reason, { source: "unhandledRejection" });
  logger.error("Unhandled promise rejection — shutting down");
  process.exit(1);
});

async function main() {
  await connectDatabase();
  await connectRedis();

  const app = createApp();
  const httpServer = http.createServer(app);
  initSocketServer(httpServer);

  httpServer.listen(env.PORT, () => {
    logger.info(`🚀 FastBite API listening on port ${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = async (signal: string) => {
    logger.info(`${signal} received, shutting down gracefully...`);
    httpServer.close(async () => {
      await disconnectDatabase();
      redis.disconnect();
      process.exit(0);
    });
    // Force-exit if graceful shutdown hangs.
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

main().catch((err) => {
  logger.error(`Failed to start server: ${err instanceof Error ? err.stack : err}`);
  process.exit(1);
});
