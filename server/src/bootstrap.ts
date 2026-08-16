import mongoose from "mongoose";
import { IngestionService } from "./application/IngestionService.js";
import type { AppConfig } from "./config/config.js";
import { MongoVehicleRepository } from "./infrastructure/database/MongoVehicleRepository.js";
import type { Logger } from "./infrastructure/logging/logger.js";
import { NhtsaClient } from "./infrastructure/nhtsa/NhtsaClient.js";

export async function buildDependencies(config: AppConfig, logger: Logger) {
  await mongoose.connect(config.MONGODB_URI, { serverSelectionTimeoutMS: 10_000 });
  const repository = new MongoVehicleRepository();
  const source = new NhtsaClient(config, logger);
  const ingestion = new IngestionService(source, repository, logger, config.INGESTION_CONCURRENCY);
  return { repository, ingestion };
}
