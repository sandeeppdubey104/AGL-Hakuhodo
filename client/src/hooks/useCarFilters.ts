import { useMemo, useState } from "react";
import type { Car, CarSort } from "../types/car";

export function useCarFilters(cars: Car[]) {
  const [search, setSearch] = useState("");
  const [years, setYears] = useState<number[]>([]);
  const [sort, setSort] = useState<CarSort>("year-desc");

  const availableYears = useMemo(
    () => [...new Set(cars.map(({ year }) => year))].sort((a, b) => b - a),
    [cars],
  );

  const filteredCars = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();
    const next = cars.filter(
      ({ model, year }) =>
        model.toLocaleLowerCase().includes(normalizedSearch) &&
        (years.length === 0 || years.includes(year)),
    );

    return [...next].sort((a, b) => {
      if (sort === "model-asc") return a.model.localeCompare(b.model);
      if (sort === "model-desc") return b.model.localeCompare(a.model);
      if (sort === "year-asc") return a.year - b.year;
      return b.year - a.year;
    });
  }, [cars, search, sort, years]);

  const clearFilters = () => {
    setSearch("");
    setYears([]);
  };

  return { availableYears, clearFilters, filteredCars, search, setSearch, sort, setSort, years, setYears };
}
