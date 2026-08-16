import { useMutation, useQuery } from "@apollo/client";
import { useCallback, useMemo, useState } from "react";
import { CREATE_CAR, GET_CARS } from "../graphql/queries";
import type { Car, NewCar } from "../types/car";

interface CarsData { cars: Car[] }
interface CreateCarData { createCar: Car }

export function useCars() {
  const { data, loading, error, refetch } = useQuery<CarsData>(GET_CARS, {
    notifyOnNetworkStatusChange: true,
  });
  const [createCar] = useMutation<CreateCarData, { input: NewCar }>(CREATE_CAR);
  const [localCars, setLocalCars] = useState<Car[]>([]);
  const [creationError, setCreationError] = useState<string | null>(null);

  const cars = useMemo(() => [...(data?.cars ?? []), ...localCars], [data?.cars, localCars]);

  const addCar = useCallback(async (input: NewCar) => {
    setCreationError(null);
    let car: Car = { ...input, id: crypto.randomUUID() };

    try {
      const response = await createCar({ variables: { input } });
      if (response.data?.createCar) car = response.data.createCar;
    } catch {
      setCreationError("Saved locally. The API could not be reached.");
    }

    setLocalCars((current) => [...current, car]);
    return car;
  }, [createCar]);

  return { cars, loading, error, creationError, addCar, refetch };
}
