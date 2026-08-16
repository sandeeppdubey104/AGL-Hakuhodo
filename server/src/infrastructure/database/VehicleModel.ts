import { Schema, model } from "mongoose";
import type { VehicleMake } from "../../domain/vehicle.js";

const vehicleTypeSchema = new Schema({
  typeId: { type: Number, required: true },
  name: { type: String, required: true, trim: true },
  isPrimary: { type: Boolean, default: null },
}, { _id: false });

const vehicleMakeSchema = new Schema<VehicleMake>({
  makeId: { type: Number, required: true, unique: true, index: true },
  name: { type: String, required: true, trim: true, index: true },
  vehicleTypes: { type: [vehicleTypeSchema], default: [] },
  source: { type: String, enum: ["NHTSA"], required: true },
  ingestedAt: { type: Date, required: true },
}, { timestamps: true, versionKey: false });

vehicleMakeSchema.index({ "vehicleTypes.name": 1 });

export const VehicleModel = model<VehicleMake>("VehicleMake", vehicleMakeSchema);
