export interface VehicleType {
  typeId: number;
  name: string;
  isPrimary: boolean | null;
}

export interface VehicleMake {
  makeId: number;
  name: string;
  vehicleTypes: VehicleType[];
  source: "NHTSA";
  ingestedAt: Date;
}

export interface VehicleFilters {
  makeId?: number;
  name?: string;
  vehicleType?: string;
}

export interface PageInput { limit: number; offset: number }
export interface VehiclePage { items: VehicleMake[]; total: number; limit: number; offset: number }

export interface VehicleRepository {
  find(filters: VehicleFilters, page: PageInput): Promise<VehiclePage>;
  findByMakeId(makeId: number): Promise<VehicleMake | null>;
  upsertMany(makes: VehicleMake[]): Promise<number>;
}
