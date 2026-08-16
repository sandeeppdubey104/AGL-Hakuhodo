import pino from "pino";
import type { AppConfig } from "../../config/config.js";

export function createLogger(config: Pick<AppConfig, "LOG_LEVEL">) {
  return pino({ level: config.LOG_LEVEL, base: { service: "vehicle-catalog-api" }, timestamp: pino.stdTimeFunctions.isoTime });
}

export type Logger = ReturnType<typeof createLogger>;
