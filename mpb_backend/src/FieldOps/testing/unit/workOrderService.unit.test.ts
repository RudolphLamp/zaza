import { work_orders, workers } from "../../data";
import { describe, test, expect } from "@jest/globals";

describe("Work Order Data", () => {
  test("work orders array is not empty", () => {
    expect(work_orders.length).toBeGreaterThan(0);
  });

  test("work order 101 has correct structure", () => {
    const wo = work_orders.find(w => w.work_order_id === 101);
    expect(wo).toBeDefined();
    expect(wo?.status).toBe("PENDING");
    expect(wo?.priority).toBe("HIGH");
    expect(wo?.fault.fault_type).toBe("Water");
  });

  test("work order 102 is IN_PROGRESS", () => {
    const wo = work_orders.find(w => w.work_order_id === 102);
    expect(wo?.status).toBe("IN_PROGRESS");
  });
});

describe("Worker Data", () => {
  test("workers array is not empty", () => {
    expect(workers.length).toBeGreaterThan(0);
  });

  test("worker 1 is FREE", () => {
    const w = workers.find(w => w.sa_id_number === "1");
    expect(w?.availability).toBe("FREE");
  });

  test("worker 2 is BUSY", () => {
    const w = workers.find(w => w.sa_id_number === "2");
    expect(w?.availability).toBe("BUSY");
  });
});