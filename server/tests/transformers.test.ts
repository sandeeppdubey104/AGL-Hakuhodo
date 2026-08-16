import { describe, expect, it } from "vitest";
import { TransformationError } from "../src/domain/errors.js";
import { parseXml } from "../src/infrastructure/nhtsa/xmlParser.js";
import { transformMakes, transformVehicleTypes } from "../src/infrastructure/nhtsa/transformers.js";
import { makesXml, typesXml } from "./fixtures.js";

describe("NHTSA transformations", () => {
  it("normalizes makes into the unified domain shape", () => {
    const now = new Date("2026-01-01T00:00:00Z");
    expect(transformMakes(parseXml(makesXml), now)[0]).toEqual({ makeId: 440, name: "Aston Martin", vehicleTypes: [], source: "NHTSA", ingestedAt: now });
  });

  it("normalizes vehicle types and boolean flags", () => {
    expect(transformVehicleTypes(parseXml(typesXml))).toEqual([
      { typeId: 2, name: "Passenger Car", isPrimary: true },
      { typeId: 7, name: "Multipurpose Passenger Vehicle", isPrimary: false },
    ]);
  });

  it("supports a single result object and a missing optional primary flag", () => {
    const result = transformVehicleTypes({ Response: { Results: { VehicleTypesForMakeIds: { VehicleTypeId: "2", VehicleTypeName: "Car" } } } });
    expect(result).toEqual([{ typeId: 2, name: "Car", isPrimary: null }]);
  });

  it("rejects malformed rows instead of persisting corrupt data", () => {
    expect(() => transformMakes({ Response: { Results: { AllVehicleMakes: { Make_ID: "bad", Make_Name: "" } } } })).toThrow(TransformationError);
  });
});
