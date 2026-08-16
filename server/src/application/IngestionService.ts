import type { VehicleMake, VehicleRepository } from "../domain/vehicle.js";
import type { Logger } from "../infrastructure/logging/logger.js";
import type { VehicleSourceClient } from "../infrastructure/nhtsa/NhtsaClient.js";

export interface IngestionFailure { makeId: number; makeName: string; message: string }
export interface IngestionReport { totalMakes: number; enrichedMakes: number; persistedMakes: number; failures: IngestionFailure[]; durationMs: number }

async function mapConcurrent<T>(items: T[], concurrency: number, work: (item: T) => Promise<void>) {
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      await work(items[index] as T);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
}

export class IngestionService {
  constructor(private readonly source: VehicleSourceClient, private readonly repository: VehicleRepository, private readonly logger: Logger, private readonly concurrency: number) {}

  async run(): Promise<IngestionReport> {
    const startedAt = Date.now();
    const makes: VehicleMake[] = await this.source.getAllMakes();
    const failures: IngestionFailure[] = [];
    let enrichedMakes = 0;

    await mapConcurrent(makes, this.concurrency, async (make) => {
      try {
        make.vehicleTypes = await this.source.getVehicleTypes(make.makeId);
        enrichedMakes += 1;
      } catch (error) {
        const failure = { makeId: make.makeId, makeName: make.name, message: error instanceof Error ? error.message : "Unknown transformation failure" };
        failures.push(failure);
        this.logger.error({ event: "vehicle_enrichment_failure", ...failure, error }, "Unable to enrich vehicle make");
      }
    });

    const persistedMakes = await this.repository.upsertMany(makes);
    const report = { totalMakes: makes.length, enrichedMakes, persistedMakes, failures, durationMs: Date.now() - startedAt };
    this.logger.info({ event: "ingestion_complete", ...report, failures: failures.length }, "Vehicle ingestion completed");
    return report;
  }
}
