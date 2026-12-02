import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MetricCard } from "./MetricCard";

describe("MetricCard", () => {
  it("renders metric title, value, and change", () => {
    render(
      <MetricCard
        metric={{
          id: "customers",
          title: "Customers",
          value: "3,781",
          change: "+11.01%",
          trend: "up",
          variant: "primary",
        }}
      />,
    );

    expect(screen.getByText("Customers")).toBeInTheDocument();
    expect(screen.getByText("3,781")).toBeInTheDocument();
    expect(screen.getByText("+11.01%")).toBeInTheDocument();
  });
});
