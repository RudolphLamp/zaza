/**
 * Unit tests for WorkOrderCard component
 * Component location: app/fieldops/work-orders/_components/WorkOrderCard.tsx
 * Extracted from: app/fieldops/work-orders/page.tsx (lines 4–31)
 *
 * Tests that the card renders all props correctly and builds the correct link href.
 */

import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import WorkOrderCard from "@/app/fieldops/work-orders/_components/WorkOrderCardfie";

// Mock next/link to render as a plain <a> tag (no Next.js router needed)
jest.mock("next/link", () =>
  function MockLink({ href, children }: { href: string; children: React.ReactNode }) {
    return <a href={href}>{children}</a>;
  }
);

// Mock lucide-react icons as identifiable SVG stubs
jest.mock("lucide-react", () =>
  new Proxy({}, {
    get: (_target, name) =>
      function Icon() {
        return <svg data-testid={`icon-${String(name)}`} />;
      },
  })
);

// Sample mock work order matching the real data shape from the frontend
const mockWorkOrder = {
  id: "WO-1",
  title: "Fix Leaking Pipe",
  location: "Location A",
  status: "Pending",
};

describe("WorkOrderCard", () => {
  test("renders the work order ID", () => {
    render(<WorkOrderCard {...mockWorkOrder} />);
    expect(screen.getByText("WO-1")).toBeInTheDocument();
  });

  test("renders the work order title", () => {
    render(<WorkOrderCard {...mockWorkOrder} />);
    expect(screen.getByText("Fix Leaking Pipe")).toBeInTheDocument();
  });

  test("renders location prefixed with 'Location: '", () => {
    render(<WorkOrderCard {...mockWorkOrder} />);
    expect(screen.getByText(/Location: Location A/)).toBeInTheDocument();
  });

  test("renders status prefixed with 'Status: '", () => {
    render(<WorkOrderCard {...mockWorkOrder} />);
    expect(screen.getByText(/Status: Pending/)).toBeInTheDocument();
  });

  test("link href points to /fieldops/work-orders/WO-1", () => {
    render(<WorkOrderCard {...mockWorkOrder} />);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/fieldops/work-orders/WO-1");
  });

  test("builds correct href for a different ID", () => {
    render(<WorkOrderCard {...mockWorkOrder} id="WO-3" />);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/fieldops/work-orders/WO-3");
  });

  test("renders ChevronRight icon", () => {
    render(<WorkOrderCard {...mockWorkOrder} />);
    expect(screen.getByTestId("icon-ChevronRight")).toBeInTheDocument();
  });

  test("renders 'In Progress' status correctly", () => {
    render(<WorkOrderCard {...mockWorkOrder} status="In Progress" />);
    expect(screen.getByText(/Status: In Progress/)).toBeInTheDocument();
  });

  test("renders 'Completed' status correctly", () => {
    render(<WorkOrderCard {...mockWorkOrder} status="Completed" />);
    expect(screen.getByText(/Status: Completed/)).toBeInTheDocument();
  });
});