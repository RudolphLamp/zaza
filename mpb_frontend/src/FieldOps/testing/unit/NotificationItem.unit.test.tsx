/**
 * Unit tests for NotificationCard component
 * Component location: app/fieldops/notifications/_components/NotificationCard.tsx
 * Extracted from: app/fieldops/notifications/page.tsx (lines 4–10)
 *
 * Purely presentational component — renders a text prop inside a card div.
 * Hardcoded notifications on the real page:
 *   "New work order assigned (WO-4)"
 *   "WO-2 status updated to In Progress"
 *   "Reminder: Do something for WO-1"
 *   "This is a Notification"
 */

import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { NotificationCard } from "@/app/fieldops/notifications/page";

describe("NotificationCard", () => {
  test("renders the text prop in the DOM", () => {
    render(<NotificationCard text="New work order assigned (WO-4)" />);
    expect(screen.getByText("New work order assigned (WO-4)")).toBeInTheDocument();
  });

  test("renders as a div, not a button", () => {
    render(<NotificationCard text="Test notification" />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  test("renders as a div, not a link", () => {
    render(<NotificationCard text="Test notification" />);
    expect(screen.queryByRole("link")).toBeNull();
  });

  test("renders a different text value correctly", () => {
    render(<NotificationCard text="WO-2 status updated to In Progress" />);
    expect(screen.getByText("WO-2 status updated to In Progress")).toBeInTheDocument();
  });

  test("renders an empty string without crashing", () => {
    render(<NotificationCard text="" />);
    // Should not throw — component renders without content
  });

  test("renders a long text string without crashing", () => {
    const longText = "A".repeat(300);
    render(<NotificationCard text={longText} />);
    expect(screen.getByText(longText)).toBeInTheDocument();
  });
});