import type { FilterQuery } from "mongoose";
import { DatastoreError } from "../../domain/errors.js";
import type { PageInput, VehicleFilters, VehicleMake, VehicleRepository } from "../../domain/vehicle.js";
import { VehicleModel } from "./VehicleModel.js";

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export class MongoVehicleRepository implements VehicleRepository {
  async find(filters: VehicleFilters, page: PageInput) {
    try {
      const query: FilterQuery<VehicleMake> = {};
      if (filters.makeId !== undefined) query.makeId = filters.makeId;
      if (filters.name) query.name = { $regex: `^${escapeRegex(filters.name.trim())}`, $options: "i" };
      if (filters.vehicleType) query["vehicleTypes.name"] = { $regex: `^${escapeRegex(filters.vehicleType.trim())}`, $options: "i" };
      const [items, total] = await Promise.all([
        VehicleModel.find(query).sort({ name: 1 }).skip(page.offset).limit(page.limit).lean().exec(),
        VehicleModel.countDocuments(query).exec(),
      ]);
      return { items: items as VehicleMake[], total, ...page };
    } catch (error) {
      throw new DatastoreError("Unable to query vehicles", error);
    }
  }

  async findByMakeId(makeId: number) {
    try {
      return await VehicleModel.findOne({ makeId }).lean<VehicleMake>().exec();
    } catch (error) {
      throw new DatastoreError("Unable to query vehicle make", error);
    }
  }

  async upsertMany(makes: VehicleMake[]) {
    if (makes.length === 0) return 0;
    try {
      await VehicleModel.bulkWrite(makes.map((make) => ({
        updateOne: { filter: { makeId: make.makeId }, update: { $set: make }, upsert: true },
      })), { ordered: false });
      return makes.length;
    } catch (error) {
      throw new DatastoreError("Unable to persist vehicle makes", error);
    }
  }
}
