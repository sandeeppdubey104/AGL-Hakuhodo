import { Alert, Box, Button, CircularProgress, Container, Stack, Typography } from "@mui/material";
import { AddCarForm } from "../components/AddCarForm";
import { CarCard } from "../components/CarCard";
import { CarFilters } from "../components/CarFilters";
import { useCarFilters } from "../hooks/useCarFilters";
import { useCars } from "../hooks/useCars";

export function CarsPage() {
  const { cars, loading, error, creationError, addCar, refetch } = useCars();
  const filters = useCarFilters(cars);

  return (
    <Box component="main" pb={8}>
      <Box className="hero-pattern" color="white" py={{ xs: 7, md: 10 }}>
        <Container maxWidth="lg">
          <Typography variant="overline" sx={{ color: "#8db8ff", letterSpacing: ".2em", fontWeight: 800 }}>Curated garage</Typography>
          <Typography component="h1" variant="h1" sx={{ fontSize: { xs: "2.75rem", md: "4.75rem" }, maxWidth: 760 }}>Find a car worth driving.</Typography>
          <Typography variant="h6" sx={{ color: "rgba(255,255,255,.72)", maxWidth: 600, mt: 2, fontWeight: 400 }}>Search, compare, and add to a responsive collection powered by GraphQL.</Typography>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ mt: { xs: -3, md: -4 } }}>
        <Box sx={{ bgcolor: "background.paper", borderRadius: 3, p: { xs: 2, md: 3 }, boxShadow: 3 }}>
          <CarFilters search={filters.search} onSearchChange={filters.setSearch} years={filters.years} availableYears={filters.availableYears} onYearsChange={filters.setYears} sort={filters.sort} onSortChange={filters.setSort} />
        </Box>

        <Stack direction="row" justifyContent="space-between" alignItems="end" mt={6} mb={2.5}>
          <Box><Typography component="h2" variant="h4">Available cars</Typography><Typography color="text.secondary">{filters.filteredCars.length} {filters.filteredCars.length === 1 ? "result" : "results"}</Typography></Box>
          {(filters.search || filters.years.length > 0) && <Button onClick={filters.clearFilters}>Clear filters</Button>}
        </Stack>

        {loading && cars.length === 0 && <Box role="status" textAlign="center" py={10}><CircularProgress aria-label="Loading cars" /></Box>}
        {error && <Alert severity="error" action={<Button color="inherit" onClick={() => void refetch()}>Retry</Button>}>We couldn’t load the cars. Please try again.</Alert>}
        {!loading && !error && filters.filteredCars.length === 0 && <Alert severity="info">No cars match those filters.</Alert>}
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" }, gap: 3 }}>
          {filters.filteredCars.map((car) => <CarCard key={car.id} car={car} />)}
        </Box>

        <Box mt={8}><AddCarForm onAdd={addCar} notice={creationError} /></Box>
      </Container>
    </Box>
  );
}
