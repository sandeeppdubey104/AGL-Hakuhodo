import { CardMedia } from "@mui/material";
import type { Car } from "../types/car";

type Props = Pick<Car, "make" | "model" | "mobile" | "tablet" | "desktop">;

export function ResponsiveCarImage({ make, model, mobile, tablet, desktop }: Props) {
  return (
    <picture>
      <source media="(max-width: 640px)" srcSet={mobile} />
      <source media="(max-width: 1023px)" srcSet={tablet} />
      <CardMedia component="img" src={desktop} alt={`${make} ${model}`} loading="lazy" sx={{ height: 218, objectFit: "cover", bgcolor: "grey.100" }} />
    </picture>
  );
}
