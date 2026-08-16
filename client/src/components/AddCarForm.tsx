import { Alert, Box, Button, Stack, TextField, Typography } from "@mui/material";
import { type ChangeEvent, type FormEvent, useState } from "react";
import type { NewCar } from "../types/car";

const fallbackImage = "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1280&q=80";
const initialValues = { make: "", model: "", year: String(new Date().getFullYear()), color: "", image: "" };

export function AddCarForm({ onAdd, notice }: { onAdd: (car: NewCar) => Promise<unknown>; notice?: string | null }) {
  const [values, setValues] = useState(initialValues);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const update = (field: keyof typeof values) => (event: ChangeEvent<HTMLInputElement>) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    setSubmitted(false);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    const image = values.image.trim() || fallbackImage;
    await onAdd({
      make: values.make.trim(), model: values.model.trim(), year: Number(values.year), color: values.color.trim(),
      mobile: image, tablet: image, desktop: image,
    });
    setValues(initialValues);
    setSubmitting(false);
    setSubmitted(true);
  };

  return (
    <Box component="form" onSubmit={submit} sx={{ p: { xs: 2.5, md: 4 }, bgcolor: "background.paper", borderRadius: 3, boxShadow: 2 }}>
      <Typography component="h2" variant="h5" mb={0.5}>Add a car</Typography>
      <Typography color="text.secondary" mb={3}>Create a local entry. Image URL is optional.</Typography>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
        <TextField required label="Make" value={values.make} onChange={update("make")} />
        <TextField required label="Model" value={values.model} onChange={update("model")} />
        <TextField required label="Year" type="number" value={values.year} onChange={update("year")} inputProps={{ min: 1886, max: 2100 }} />
        <TextField required label="Color" value={values.color} onChange={update("color")} />
        <TextField label="Image URL" type="url" value={values.image} onChange={update("image")} sx={{ gridColumn: { sm: "1 / -1" } }} />
      </Box>
      <Stack direction={{ xs: "column", sm: "row" }} alignItems={{ sm: "center" }} spacing={2} mt={3}>
        <Button type="submit" variant="contained" size="large" disabled={submitting}>{submitting ? "Adding…" : "Add car"}</Button>
        {submitted && <Alert severity={notice ? "warning" : "success"}>{notice ?? "Car added successfully."}</Alert>}
      </Stack>
    </Box>
  );
}
