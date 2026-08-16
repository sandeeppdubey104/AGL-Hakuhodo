import { act, renderHook } from "@testing-library/react";
import { expect, it } from "vitest";
import { useCarFilters } from "../hooks/useCarFilters";
import type { Car } from "../types/car";

const image = "image";
const cars: Car[] = [
  { id: "1", make: "Audi", model: "Q5", year: 2023, color: "Blue", mobile: image, tablet: image, desktop: image },
  { id: "2", make: "Audi", model: "A3", year: 2022, color: "Red", mobile: image, tablet: image, desktop: image },
];

it("filters and sorts a copy without mutating source data", () => {
  const originalOrder = cars.map(({ id }) => id);
  const { result } = renderHook(() => useCarFilters(cars));
  act(() => result.current.setSort("model-asc"));
  expect(result.current.filteredCars.map(({ model }) => model)).toEqual(["A3", "Q5"]);
  act(() => result.current.setYears([2023]));
  expect(result.current.filteredCars.map(({ model }) => model)).toEqual(["Q5"]);
  expect(cars.map(({ id }) => id)).toEqual(originalOrder);
});
