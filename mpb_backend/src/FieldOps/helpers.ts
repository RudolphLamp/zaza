import * as dataTypes from "./interfaces";
import { 
  work_groups, 
  group_members, 
  assigned_equipment, 
  equipment, 
  vehicles, 
  work_orders 
} from "./data";

export function toInt(value: unknown): number | null {
  const parsedNumber = typeof value === "string" ? Number.parseInt(value, 10) : typeof value === "number" ? value : NaN;
  return Number.isFinite(parsedNumber) ? parsedNumber : null;
}

export function findGroupByWorkOrderId(workOrderId: number): dataTypes.work_group | undefined {
  return work_groups.find((group) => group.work_order.work_order_id === workOrderId);
}

/** Returns all work orders for any group this member belongs to */
export function getWorkOrdersByMemberId(sa_id_number: string) {
  const memberGroupIds = group_members
    .filter((groupMember) => groupMember.sa_id_number === sa_id_number)
    .map((groupMember) => groupMember.group_id);
    
  return work_orders.filter((order) => 
    work_groups.some((group) => memberGroupIds.includes(group.group_id) && group.work_order.work_order_id === order.work_order_id)
  );
}

/** Returns all equipment assigned to a specific work group */
export function getEquipmentByGroupId(groupId: number) {
  const equipmentIds = assigned_equipment
    .filter((assignment) => assignment.group_id === groupId)
    .map((assignment) => assignment.equip_id);
  return equipment.filter((item) => equipmentIds.includes(item.equip_id));
}

/** Returns all vehicles assigned to a specific work group */
export function getVehiclesByGroupId(groupId: number) {
  return vehicles.filter((vehicle) => vehicle.group_id === groupId);
}

export function isValidStatus(status: unknown): status is dataTypes.WorkOrderStatus {
  return Object.values(dataTypes.WorkOrderStatus).includes(status as dataTypes.WorkOrderStatus);
}

export function isValidAvailability(availabilityStatus: unknown): availabilityStatus is dataTypes.WorkerAvailability {
  return Object.values(dataTypes.WorkerAvailability).includes(availabilityStatus as dataTypes.WorkerAvailability);
}

/**
 * Helper to get all members assigned to a specific work group.
 * Combines data from group_members and workers.
 */
export function getTeamByGroupId(groupId: number) {
  return group_members
    .filter((member) => member.group_id === groupId)
    .map((member) => {
      const workerDetails = workers.find((worker) => worker.sa_id_number === member.sa_id_number);
      return {
        group_id: member.group_id,
        sa_id_number: member.sa_id_number,
        name: workerDetails?.name ?? null, // Using descriptive names
        role: member.role,
        skill_type: member.skill_type,
        availability: member.availability,
      };
    });
}

/**
 * Helper to get the work order assigned to a specific work group.
 * Logic: One work order per group.
 */
export function getWorkOrderByGroupId(groupId: number): dataTypes.work_order | undefined {
  const targetWorkGroup = work_groups.find((group) => group.group_id === groupId);
  
  if (!targetWorkGroup) return undefined;

  // Returning the work order object nested within the work group
  return work_orders.find(
    (order) => order.work_order_id === targetWorkGroup.work_order.work_order_id
  );
}