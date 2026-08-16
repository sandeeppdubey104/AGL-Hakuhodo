import mongoose from "mongoose";
import { createHttpApp } from "./app.js";
import { buildDependencies } from "./bootstrap.js";
import { loadConfig } from "./config/config.js";
import { createLogger } from "./infrastructure/logging/logger.js";

const config = loadConfig();
const logger = createLogger(config);

process.on("uncaughtException", (error) => {
  logger.fatal({ event: "unexpected_exception", error }, "Uncaught exception");
  process.exit(1);
});
process.on("unhandledRejection", (reason) => {
  logger.fatal({ event: "unexpected_exception", reason }, "Unhandled rejection");
  process.exit(1);
});

async function main() {
  const dependencies = await buildDependencies(config, logger);
  const { httpServer } = await createHttpApp(config, dependencies, logger);
  httpServer.listen(config.PORT, () => logger.info({ event: "application_startup", port: config.PORT, environment: config.NODE_ENV }, "Vehicle API started"));

  const shutdown = async (signal: string) => {
    logger.info({ event: "graceful_shutdown", signal }, "Shutting down");
    httpServer.close(async () => { await mongoose.disconnect(); process.exit(0); });
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.once("SIGTERM", () => void shutdown("SIGTERM"));
  process.once("SIGINT", () => void shutdown("SIGINT"));
}

main().catch((error) => {
  logger.fatal({ event: "unexpected_exception", error }, "Application failed to start");
  process.exit(1);
});
