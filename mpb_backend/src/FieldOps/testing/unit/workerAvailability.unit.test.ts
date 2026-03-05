import { isValidAvailability } from "../../helpers";
import { WorkerAvailability } from "../../interfaces";

import { describe, test, expect } from "@jest/globals";

describe("Worker Availability Validation", () => {
  test("AVAILABLE is valid", () => {
    expect(isValidAvailability(WorkerAvailability.AVAILABLE)).toBe(true);
  });
  test("UNAVAILABLE is valid", () => {
    expect(isValidAvailability(WorkerAvailability.UNAVAILABLE)).toBe(true);
  });
  test("ON_LEAVE is valid", () => {
    expect(isValidAvailability(WorkerAvailability.ON_LEAVE)).toBe(true);
  });
  test("FREE is not a valid availability (it is a data value but not in enum)", () => {
    expect(isValidAvailability("FREE")).toBe(false);
  });
  test("null is invalid", () => {
    expect(isValidAvailability(null)).toBe(false);
  });
});