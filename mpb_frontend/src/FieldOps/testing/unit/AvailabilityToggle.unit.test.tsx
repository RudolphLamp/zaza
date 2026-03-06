/**
 * Unit tests for AvailabilityCard component
 * Component location: app/fieldops/_components/AvailabilityCard.tsx
 * Extracted from: app/fieldops/page.tsx (lines 27–50)
 *
 * Status is currently hardcoded to "Available" — no toggle logic yet.
 * Tests verify current static rendering behaviour.
 */

import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { AvailabilityCard } from "@/app/fieldops/page";

describe("AvailabilityCard", () => {
  test("renders the text 'Available' inside the circle", () => {
    render(<AvailabilityCard />);
    expect(screen.getByText("Available")).toBeInTheDocument();
  });

  test("renders the label 'Availability' below the circle", () => {
    render(<AvailabilityCard />);
    expect(screen.getByText("Availability")).toBeInTheDocument();
  });

  test("status text has text-success class when status is Available", () => {
    render(<AvailabilityCard />);
    const statusText = screen.getByText("Available");
    expect(statusText).toHaveClass("text-success");
  });

  test("component is not a link", () => {
    render(<AvailabilityCard />);
    const links = screen.queryAllByRole("link");
    expect(links.length).toBe(0);
  });

  test("component is not a button", () => {
    render(<AvailabilityCard />);
    const buttons = screen.queryAllByRole("button");
    expect(buttons.length).toBe(0);
  });
});