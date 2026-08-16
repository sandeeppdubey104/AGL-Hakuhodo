import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CarsPage } from "../pages/CarsPage";
import { renderWithApollo } from "./testUtils";

describe("CarsPage", () => {
  it("renders the GraphQL cars and responsive image sources", async () => {
    const { container } = renderWithApollo(<CarsPage />);
    expect(await screen.findByRole("heading", { name: "Q5" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "A3" })).toBeInTheDocument();
    const sources = container.querySelectorAll("picture source");
    expect(sources[0]).toHaveAttribute("media", "(max-width: 640px)");
    expect(sources[1]).toHaveAttribute("media", "(max-width: 1023px)");
  });

  it("searches by model case-insensitively", async () => {
    const user = userEvent.setup();
    renderWithApollo(<CarsPage />);
    await screen.findByRole("heading", { name: "Q5" });
    await user.type(screen.getByLabelText("Search by model"), "r8");
    expect(screen.getByRole("heading", { name: "R8" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Q5" })).not.toBeInTheDocument();
  });

  it("adds a car from the controlled form", async () => {
    const user = userEvent.setup();
    renderWithApollo(<CarsPage />);
    await screen.findByRole("heading", { name: "Q5" });
    const form = screen.getByRole("heading", { name: "Add a car" }).closest("form")!;
    await user.type(within(form).getByLabelText("Make *"), "Volvo");
    await user.type(within(form).getByLabelText("Model *"), "EX30");
    await user.clear(within(form).getByLabelText("Year *"));
    await user.type(within(form).getByLabelText("Year *"), "2025");
    await user.type(within(form).getByLabelText("Color *"), "Moss");
    await user.click(within(form).getByRole("button", { name: "Add car" }));
    expect(await screen.findByRole("heading", { name: "EX30" })).toBeInTheDocument();
    expect(screen.getByText("Car added successfully.")).toBeInTheDocument();
  });
});
