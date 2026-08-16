export interface Car {
  id: string;
  make: string;
  model: string;
  year: number;
  color: string;
  mobile: string;
  tablet: string;
  desktop: string;
}

export type NewCar = Omit<Car, "id">;
export type CarSort = "model-asc" | "model-desc" | "year-desc" | "year-asc";
