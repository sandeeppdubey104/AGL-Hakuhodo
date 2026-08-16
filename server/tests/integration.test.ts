import { graphql } from "graphql";
import { describe, expect, it } from "vitest";
import { IngestionService } from "../src/application/IngestionService.js";
import { createSchema } from "../src/presentation/graphql/schema.js";
import { logger, MemoryVehicleRepository } from "./helpers.js";

describe("ingestion -> persistence -> GraphQL", () => {
  it("returns normalized persisted data through a typed GraphQL query", async () => {
    const repository = new MemoryVehicleRepository();
    const source = {
      getAllMakes: async () => [{ makeId: 440, name: "Aston Martin", vehicleTypes: [], source: "NHTSA" as const, ingestedAt: new Date("2026-01-01") }],
      getVehicleTypes: async () => [{ typeId: 2, name: "Passenger Car", isPrimary: true }],
    };
    const ingestion = new IngestionService(source, repository, logger, 2);
    await ingestion.run();
    const result = await graphql({
      schema: createSchema({ repository, ingestion }),
      source: `query VehicleMakes($filter: VehicleFilterInput) { vehicleMakes(filter: $filter) { total items { makeId name vehicleTypes { name } } } }`,
      variableValues: { filter: { name: "aston" } },
    });
    expect(result.errors).toBeUndefined();
    expect(result.data).toEqual({ vehicleMakes: { total: 1, items: [{ makeId: 440, name: "Aston Martin", vehicleTypes: [{ name: "Passenger Car" }] }] } });
  });
});
