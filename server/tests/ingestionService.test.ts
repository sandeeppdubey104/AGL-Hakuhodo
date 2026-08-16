import { describe, expect, it, vi } from "vitest";
import { IngestionService } from "../src/application/IngestionService.js";
import type { VehicleMake } from "../src/domain/vehicle.js";
import { logger, MemoryVehicleRepository } from "./helpers.js";

const makes: VehicleMake[] = [1, 2, 3].map((makeId) => ({ makeId, name: `Make ${makeId}`, vehicleTypes: [], source: "NHTSA", ingestedAt: new Date() }));

describe("IngestionService", () => {
  it("limits concurrency, records partial failures, and persists all makes", async () => {
    let active = 0;
    let peak = 0;
    const source = {
      getAllMakes: vi.fn(async () => structuredClone(makes)),
      getVehicleTypes: vi.fn(async (makeId: number) => {
        active += 1; peak = Math.max(peak, active);
        await new Promise((resolve) => setTimeout(resolve, 5));
        active -= 1;
        if (makeId === 2) throw new Error("temporary failure");
        return [{ typeId: 2, name: "Passenger Car", isPrimary: true }];
      }),
    };
    const repository = new MemoryVehicleRepository();
    const report = await new IngestionService(source, repository, logger, 2).run();
    expect(peak).toBeLessThanOrEqual(2);
    expect(report).toMatchObject({ totalMakes: 3, enrichedMakes: 2, persistedMakes: 3 });
    expect(report.failures).toHaveLength(1);
    expect(repository.records).toHaveLength(3);
  });

  it("is idempotent because persistence is keyed by makeId", async () => {
    const source = { getAllMakes: async () => structuredClone(makes), getVehicleTypes: async () => [] };
    const repository = new MemoryVehicleRepository();
    const service = new IngestionService(source, repository, logger, 2);
    await service.run(); await service.run();
    expect(repository.records).toHaveLength(3);
  });
});
