import "dotenv/config";
import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  MONGODB_URI: z.string().min(1).default("mongodb://localhost:27017/vehicle_catalog"),
  NHTSA_MAKES_URL: z.string().url().default("https://vpic.nhtsa.dot.gov/api/vehicles/getallmakes?format=XML"),
  NHTSA_TYPES_URL_TEMPLATE: z.string().url().refine((value) => value.includes("{makeId}"), "must contain {makeId}").default("https://vpic.nhtsa.dot.gov/api/vehicles/GetVehicleTypesForMakeId/{makeId}?format=xml"),
  HTTP_TIMEOUT_MS: z.coerce.number().int().positive().default(10_000),
  HTTP_RETRIES: z.coerce.number().int().min(0).max(10).default(3),
  INGESTION_CONCURRENCY: z.coerce.number().int().min(1).max(50).default(5),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info"),
  ENABLE_GRAPHQL_PLAYGROUND: z.string().default("true").transform((value) => value === "true"),
  INGESTION_API_KEY: z.string().min(8).optional(),
});

export type AppConfig = z.infer<typeof schema>;

export function loadConfig(environment: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = schema.safeParse(environment);
  if (!parsed.success) throw new Error(`Invalid configuration: ${parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join(", ")}`);
  return parsed.data;
}
