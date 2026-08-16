import { Card, CardContent, Chip, Stack, Typography } from "@mui/material";
import { memo } from "react";
import type { Car } from "../types/car";
import { ResponsiveCarImage } from "./ResponsiveCarImage";

export const CarCard = memo(function CarCard({ car }: { car: Car }) {
  return (
    <Card component="article" variant="outlined" sx={{ height: "100%", overflow: "hidden", transition: "transform .2s, box-shadow .2s", "&:hover": { transform: "translateY(-4px)", boxShadow: 5 } }}>
      <ResponsiveCarImage {...car} />
      <CardContent>
        <Typography variant="overline" color="primary" fontWeight={800}>{car.make}</Typography>
        <Typography component="h3" variant="h5" fontWeight={750} gutterBottom>{car.model}</Typography>
        <Stack direction="row" spacing={1}>
          <Chip size="small" label={car.year} />
          <Chip size="small" variant="outlined" label={car.color} />
        </Stack>
      </CardContent>
    </Card>
  );
});
