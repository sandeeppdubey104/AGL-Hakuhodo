import { Box, FormControl, InputLabel, MenuItem, OutlinedInput, Select, TextField } from "@mui/material";
import type { CarSort } from "../types/car";

interface Props {
  search: string;
  onSearchChange: (value: string) => void;
  years: number[];
  availableYears: number[];
  onYearsChange: (years: number[]) => void;
  sort: CarSort;
  onSortChange: (sort: CarSort) => void;
}

export function CarFilters({ search, onSearchChange, years, availableYears, onYearsChange, sort, onSortChange }: Props) {
  return (
    <Box component="section" aria-label="Car filters" sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "2fr 1fr 1fr" }, gap: 2 }}>
      <TextField label="Search by model" value={search} onChange={(event) => onSearchChange(event.target.value)} inputProps={{ type: "search" }} />
      <FormControl>
        <InputLabel id="year-filter-label">Years</InputLabel>
        <Select<number[]> labelId="year-filter-label" multiple value={years} onChange={(event) => onYearsChange(typeof event.target.value === "string" ? [] : event.target.value)} input={<OutlinedInput label="Years" />} renderValue={(selected) => selected.join(", ")}>
          {availableYears.map((year) => <MenuItem key={year} value={year}>{year}</MenuItem>)}
        </Select>
      </FormControl>
      <FormControl>
        <InputLabel id="sort-label">Sort</InputLabel>
        <Select labelId="sort-label" label="Sort" value={sort} onChange={(event) => onSortChange(event.target.value as CarSort)}>
          <MenuItem value="year-desc">Newest first</MenuItem>
          <MenuItem value="year-asc">Oldest first</MenuItem>
          <MenuItem value="model-asc">Model A–Z</MenuItem>
          <MenuItem value="model-desc">Model Z–A</MenuItem>
        </Select>
      </FormControl>
    </Box>
  );
}
