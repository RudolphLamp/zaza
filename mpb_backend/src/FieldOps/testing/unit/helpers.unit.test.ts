import { toInt, isValidStatus, isValidAvailability, findGroupByWorkOrderId } from "../../helpers";
import { WorkOrderStatus, WorkerAvailability } from "../../interfaces";

import { describe, test, expect } from "@jest/globals";

describe("toInt", () => {
  test("converts string number to integer", () => {
    expect(toInt("101")).toBe(101);
  });
  test("returns null for non-numeric string", () => {
    expect(toInt("abc")).toBeNull();
  });
  test("returns null for undefined", () => {
    expect(toInt(undefined)).toBeNull();
  });
});

describe("isValidStatus", () => {
  test("accepts PENDING", () => {
    expect(isValidStatus(WorkOrderStatus.PENDING)).toBe(true);
  });
  test("accepts IN_PROGRESS", () => {
    expect(isValidStatus(WorkOrderStatus.IN_PROGRESS)).toBe(true);
  });
  test("rejects invalid status", () => {
    expect(isValidStatus("FLYING")).toBe(false);
  });
});

describe("isValidAvailability", () => {
  test("accepts AVAILABLE", () => {
    expect(isValidAvailability(WorkerAvailability.AVAILABLE)).toBe(true);
  });
  test("rejects invalid value", () => {
    expect(isValidAvailability("SLEEPING")).toBe(false);
  });
});

describe("findGroupByWorkOrderId", () => {
  test("finds group for work order 101", () => {
    const group = findGroupByWorkOrderId(101);
    expect(group).toBeDefined();
    expect(group?.work_order.work_order_id).toBe(101);
  });
  test("returns undefined for non-existent work order", () => {
    expect(findGroupByWorkOrderId(9999)).toBeUndefined();
  });
});