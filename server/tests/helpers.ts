import pino from "pino";
import type { AppConfig } from "../src/config/config.js";
import type { PageInput, VehicleFilters, VehicleMake, VehicleRepository } from "../src/domain/vehicle.js";

export const logger = pino({ enabled: false });

export const testConfig: AppConfig = {
  NODE_ENV: "test", PORT: 4000, MONGODB_URI: "mongodb://unused/test",
  NHTSA_MAKES_URL: "https://example.test/makes.xml",
  NHTSA_TYPES_URL_TEMPLATE: "https://example.test/makes/{makeId}/types.xml",
  HTTP_TIMEOUT_MS: 1_000, HTTP_RETRIES: 0, INGESTION_CONCURRENCY: 2,
  LOG_LEVEL: "silent", ENABLE_GRAPHQL_PLAYGROUND: false,
};

export class MemoryVehicleRepository implements VehicleRepository {
  readonly records = new Map<number, VehicleMake>();
  async upsertMany(makes: VehicleMake[]) { makes.forEach((make) => this.records.set(make.makeId, structuredClone(make))); return makes.length; }
  async findByMakeId(makeId: number) { return this.records.get(makeId) ?? null; }
  async find(filters: VehicleFilters, page: PageInput) {
    const all = [...this.records.values()].filter((make) =>
      (filters.makeId === undefined || make.makeId === filters.makeId) &&
      (!filters.name || make.name.toLowerCase().startsWith(filters.name.toLowerCase())) &&
      (!filters.vehicleType || make.vehicleTypes.some((type) => type.name.toLowerCase().startsWith(filters.vehicleType!.toLowerCase()))),
    ).sort((a, b) => a.name.localeCompare(b.name));
    return { items: all.slice(page.offset, page.offset + page.limit), total: all.length, ...page };
  }
}
