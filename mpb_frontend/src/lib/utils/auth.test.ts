import { getRouteByRoles } from "./auth";

describe("getRouteByRoles utility", () => {
  test('should redirect to /dashboard for "Admin"', () => {
    expect(getRouteByRoles(["Admin"])).toBe("/dashboard");
  });

  test('should redirect to /dispatch for "Artisan"', () => {
    expect(getRouteByRoles(["Artisan"])).toBe("/dispatch");
  });

  test('should redirect to /fieldops for "Worker"', () => {
    expect(getRouteByRoles(["Worker"])).toBe("/fieldops");
  });

  test('should redirect to /dashboard for "Resident"', () => {
    expect(getRouteByRoles(["Resident"])).toBe("/dashboard");
  });

  test("should handle multiple roles by prioritizing based on the current implementation order", () => {
    // Current logic: Admin > Artisan > Worker > Resident
    expect(getRouteByRoles(["Worker", "Admin"])).toBe("/dashboard");
    expect(getRouteByRoles(["Artisan", "Worker"])).toBe("/dispatch");
  });

  test("should default to /dashboard for unknown or empty roles", () => {
    expect(getRouteByRoles([])).toBe("/dashboard");
    expect(getRouteByRoles(["Unidentified"] as any)).toBe("/dashboard");
  });
});
