import mongoose from "mongoose";
import { buildDependencies } from "../bootstrap.js";
import { loadConfig } from "../config/config.js";
import { createLogger } from "../infrastructure/logging/logger.js";

const config = loadConfig();
const logger = createLogger(config);

try {
  const { ingestion } = await buildDependencies(config, logger);
  const report = await ingestion.run();
  logger.info({ report }, "Ingestion CLI finished");
  await mongoose.disconnect();
} catch (error) {
  logger.fatal({ event: "unexpected_exception", error }, "Ingestion CLI failed");
  await mongoose.disconnect();
  process.exitCode = 1;
}
