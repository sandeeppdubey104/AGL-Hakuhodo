import { TransformationError } from "../../domain/errors.js";
import type { VehicleMake, VehicleType } from "../../domain/vehicle.js";

type UnknownRecord = Record<string, unknown>;
const asRecord = (value: unknown): UnknownRecord | undefined => value && typeof value === "object" ? value as UnknownRecord : undefined;
const asArray = (value: unknown): unknown[] => value === undefined ? [] : Array.isArray(value) ? value : [value];

function resultsFrom(document: UnknownRecord): UnknownRecord {
  const response = asRecord(document.Response) ?? document;
  const results = asRecord(response.Results);
  if (!results) throw new TransformationError("XML response is missing Response.Results");
  return results;
}

function requiredNumber(value: unknown, field: string): number {
  const result = Number(value);
  if (!Number.isInteger(result) || result < 0) throw new TransformationError(`Invalid ${field}: ${String(value)}`);
  return result;
}

function requiredString(value: unknown, field: string): string {
  if (typeof value !== "string" || value.trim() === "") throw new TransformationError(`Invalid ${field}`);
  return value.trim();
}

export function transformMakes(document: UnknownRecord, now = new Date()): VehicleMake[] {
  const rows = asArray(resultsFrom(document).AllVehicleMakes);
  if (rows.length === 0) throw new TransformationError("No vehicle makes found in XML response");

  return rows.map((raw) => {
    const row = asRecord(raw);
    if (!row) throw new TransformationError("Vehicle make row is not an object");
    return {
      makeId: requiredNumber(row.Make_ID, "Make_ID"),
      name: requiredString(row.Make_Name, "Make_Name"),
      vehicleTypes: [],
      source: "NHTSA" as const,
      ingestedAt: now,
    };
  });
}

export function transformVehicleTypes(document: UnknownRecord): VehicleType[] {
  const results = resultsFrom(document);
  const rows = asArray(results.VehicleTypesForMakeIds ?? results.VehicleTypesForMakeId);

  return rows.map((raw) => {
    const row = asRecord(raw);
    if (!row) throw new TransformationError("Vehicle type row is not an object");
    const primary = row.IsPrimary;
    return {
      typeId: requiredNumber(row.VehicleTypeId, "VehicleTypeId"),
      name: requiredString(row.VehicleTypeName, "VehicleTypeName"),
      isPrimary: primary === undefined || primary === "" ? null : String(primary).toLowerCase() === "true",
    };
  });
}
