import * as dataTypes from "./interfaces";
import { work_groups } from "./data";

export function toInt(value: unknown): number | null {
  const n = typeof value === "string" ? Number.parseInt(value, 10) : typeof value === "number" ? value : NaN;
  return Number.isFinite(n) ? n : null;
}

export function findGroupByWorkOrderId(workOrderId: number): dataTypes.work_group | undefined {
  return work_groups.find((work_group) => work_group.work_order.work_order_id === workOrderId);
}

export function isValidStatus(status: unknown): status is dataTypes.WorkOrderStatus {
  return status === dataTypes.WorkOrderStatus.PENDING || status === dataTypes.WorkOrderStatus.IN_PROGRESS || status === dataTypes.WorkOrderStatus.PENDING_QC || status === dataTypes.WorkOrderStatus.RESOLVED || status === dataTypes.WorkOrderStatus.CANCELLED;
}

export function isValidAvailability(a: unknown): a is dataTypes.WorkerAvailability {
  return a === dataTypes.WorkerAvailability.AVAILABLE || a === dataTypes.WorkerAvailability.UNAVAILABLE || a === dataTypes.WorkerAvailability.ON_LEAVE;
}
