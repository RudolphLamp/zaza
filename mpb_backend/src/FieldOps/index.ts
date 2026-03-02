import { Router } from "express";
import * as dataTypes from "./interfaces.js";
import { workers, group_members, work_orders, work_groups, equipment, notifications, assigned_equipment, vehicles } from "./data";
import { toInt, findGroupByWorkOrderId, isValidStatus, isValidAvailability } from "./helpers";



/*
  Everywhere we see work_order replace with work_group *in the api functions
  Everywhere we see worker repace with group_member

  IMPORTANT Logic notes:
  Note one work order is assigned to one work group, but a work group can have multiple workers
  Workers can only be assigned to one work group at a time, but can be reassigned to different groups as needed
  Which means that a worker has only one workorder to work on at a time, 
  but can be moved to a different work order once their current one is completed or if priorities change
*/

// -------------------- Endpoints --------------------

const router = Router();

/**
 * GET /workers?ids=1,2,3
 * Fetch worker details for a list of worker IDs.
 */
router.get("/workers", (req, res) => {
  const raw = req.query.ids;
  const ids = typeof raw === "string" ? raw.split(",").map((idString) => String(idString.trim())).filter(Number.isFinite) : [];

  if (!ids.length) {
    return res.status(400).json({ error: "ids query parameter is required (e.g. ?ids=1,2)" });
  }

  const workerDetails = workers.filter((worker) => ids.includes(worker.sa_id_number));
  return res.json(workerDetails);
});

/**
 * GET /work-orders/assigned/:workerId
 * Work orders for which this worker is a member of the work_group.
 */
router.get("/work-orders/assigned/:workerId", (req, res) => {
  const workerId = req.params.workerId;
  if (workerId === undefined || workerId === null) return res.status(400).json({ error: "workerId must be a string" });

  // 1) groups this worker belongs to
  const groupIds = group_members.filter((groupMember) => groupMember.sa_id_number === workerId).map((groupMember) => groupMember.group_id);

  // 2) work orders linked to those groups
  const workOrderIds = work_groups.filter((workGroup) => groupIds.includes(workGroup.group_id)).map((workGroup) => workGroup.work_order.work_order_id);

  // 3) full work order records
  const assigned = work_orders.filter((workOrder) => workOrderIds.includes(workOrder.work_order_id));

  return res.json(assigned);
});

/**
 * GET /work-orders/:workOrderId/team
 * Returns group members (role, skill_type, availability) for this work order.
 */
router.get("/work-orders/:workOrderId/team", (req, res) => {
  const workOrderId = toInt(req.params.workOrderId);
  if (workOrderId === null) return res.status(400).json({ error: "workOrderId must be a number" });

  const workGroup = findGroupByWorkOrderId(workOrderId);
  if (!workGroup) return res.status(404).json({ error: "Work order not assigned to a group" });

  const team = group_members
    .filter((groupMember) => groupMember.group_id === workGroup.group_id)
    .map((groupMember) => {
      const foundWorker = workers.find((worker) => worker.sa_id_number === groupMember.sa_id_number);
      return {
        group_id: groupMember.group_id,
        worker_id: groupMember.sa_id_number,
       // name: foundWorker?.name ?? null,
       // phone: foundWorker?.phone ?? null,
        role: groupMember.role,
        skill_type: groupMember.skill_type,
        availability: groupMember.availability,
      };
    });

  return res.json(team);
});

/**
 * NEEDS TO BE UPDATED TO UPDATED TO SET GROUP AS ACTIVE
 * POST /work-orders/:workOrderId/start
 * Transitions work_order.status PENDING -> IN_PROGRESS.
 */
router.post("/work-orders/:workOrderId/start", (req, res) => {
  const workOrderId = toInt(req.params.workOrderId);
  if (workOrderId === null) return res.status(400).json({ error: "workOrderId must be a number" });

  const workOrder = work_orders.find((workOrder) => workOrder.work_order_id === workOrderId);
  if (!workOrder) return res.status(404).json({ error: "Work order not found" });

  if (workOrder.status !== "PENDING") {
    return res.status(400).json({ error: `Work order is ${workOrder.status} and cannot be started.` });
  }

  workOrder.status = "IN_PROGRESS";
  return res.json(workOrder);
});

/**
 * POST /work-orders/:workOrderId/complete
 * Stores evidence_docs on work_group and moves work_order to PENDING_QC.
 *
 * Body:
 *  { "notes": string|null, "image_base64": string|null }
 */
router.post("/work-orders/:workOrderId/complete", (req, res) => {
  const workOrderId = toInt(req.params.workOrderId);
  if (workOrderId === null) return res.status(400).json({ error: "workOrderId must be a number" });

  const workGroup = findGroupByWorkOrderId(workOrderId);
  if (!workGroup) return res.status(404).json({ error: "Work order not assigned to a group" });

  const notes = req.body?.notes ?? null;
  const image_base64 = req.body?.image_base64 ?? null;

  workGroup.evidence_docs = { id: 1, notes, image_base64, uploaded_at: new Date() }; //Generate random ID or use a proper method in real implementation

  const workOrder = work_orders.find((workOrder) => workOrder.work_order_id === workOrderId);
  if (workOrder) workOrder.status = "PENDING_QC";

  console.log(`Work order ${workOrderId} submitted for QC.`);
  return res.json({ success: true });
});

/**
 * PUT /workers/:workerId/status
 * Body: { "availability": "FREE" | "BUSY" | "ON_BREAK" }
 */
router.put("/workers/:workerId/status", (req, res) => {
  const workerId = req.params.workerId;
  //if (workerId === null) return res.status(400).json({ error: "workerId must be a number" });

  const availability = req.body?.availability;
  if (!isValidAvailability(availability)) {
    return res.status(400).json({ error: "Invalid availability. Use FREE, BUSY, or ON_BREAK." });
  }

  const foundWorker = workers.find((worker) => worker.sa_id_number === workerId);
  if (!foundWorker) return res.status(404).json({ error: "Worker not found" });

  foundWorker.availability = availability;

  // (Optional) keep group_members availability in sync too:
  for (const groupMember of group_members) {
    if (groupMember.sa_id_number === workerId) groupMember.availability = availability;
  }

  return res.json({ success: true });
});

/**
 * GET /workers/:workerId/notifications
 */
router.get("/workers/:workerId/notifications", (req, res) => {
  const workerId = toInt(req.params.workerId);
  if (workerId === null) return res.status(400).json({ error: "workerId must be a number" });

  const workerNotifications = notifications.filter((notification) => notification.worker_id === workerId);
  return res.json(workerNotifications);
});



/**
 * GET /work-orders/:workOrderId/equipment
 * (Optional) equipment assigned to this work order's group.
 */
router.get("/work-orders/:workOrderId/equipment", (req, res) => {
  const workOrderId = toInt(req.params.workOrderId);
  if (workOrderId === null) return res.status(400).json({ error: "workOrderId must be a number" });

  const workGroup = findGroupByWorkOrderId(workOrderId);
  if (!workGroup) return res.status(404).json({ error: "Work order not assigned to a group" });

  const equipIds = assigned_equipment.filter((assignment) => assignment.group_id === workGroup.group_id).map((assignment) => assignment.equip_id);
  const equip = equipment.filter((equipmentItem) => equipIds.includes(equipmentItem.equip_id));

  return res.json(equip);
});

/**
 * GET /work-orders/:workOrderId/vehicles
 * (Optional) vehicles assigned to this work order's group.
 */
router.get("/work-orders/:workOrderId/vehicles", (req, res) => {
  const workOrderId = toInt(req.params.workOrderId);
  if (workOrderId === null) return res.status(400).json({ error: "workOrderId must be a number" });

  const workGroup = findGroupByWorkOrderId(workOrderId);
  if (!workGroup) return res.status(404).json({ error: "Work order not assigned to a group" });

  //const regs = assigned_vehicles.filter((av) => av.group_id === workGroup.group_id).map((av) => av.vehicle_reg);
  const foundVehicle = vehicles.filter((vehicle) => vehicle.group_id === workGroup.group_id);

  return res.json(foundVehicle);
});

/**
 * POST /sync   (Offline sync)
 * Body:
 * {
 *   "worker_id": number,
 *   "updates": [
 *     { "local_id"?: string, "work_order_id": number, "action": "UPDATE_STATUS", "payload": { "status": WorkOrderStatus } }
 *     { "local_id"?: string, "work_order_id": number, "action": "SUBMIT_EVIDENCE", "payload": { "notes"?: string|null, "image_base64"?: string|null } }
 *   ]
 * }
 */
router.post("/sync", (req, res) => {
  const workerId = req.body?.worker_id;
  const updates = req.body?.updates;

  if (workerId === undefined || workerId === null || !Array.isArray(updates)) {
    return res.status(400).json({ error: "Invalid sync payload. Expected { worker_id, updates: [] }" });
  }

  const processed_ids: Array<string | number> = [];
  const failed_ids: Array<string | number> = [];

  const validActions = ["UPDATE_STATUS", "SUBMIT_EVIDENCE"] as const;

  for (const update of updates) {
    const local_id = update?.local_id;
    const work_order_id = update?.work_order_id;
    const action = update?.action;
    const payload = update?.payload;

    const idForTracking = local_id ?? work_order_id;

    // Basic validation
    if (typeof work_order_id !== "number" || !validActions.includes(action)) {
      failed_ids.push(idForTracking);
      continue;
    }

    const workOrder = work_orders.find((workOrder) => workOrder.work_order_id === work_order_id);
    const workGroup = findGroupByWorkOrderId(work_order_id);

    if (!workOrder || !workGroup) {
      failed_ids.push(idForTracking);
      continue;
    }

    if (action === "UPDATE_STATUS") {
      const nextStatus = payload?.status;
      if (!isValidStatus(nextStatus)) {
        failed_ids.push(idForTracking);
        continue;
      }
      workOrder.status = nextStatus;
      processed_ids.push(idForTracking);
      continue;
    }

    if (action === "SUBMIT_EVIDENCE") {
      const notes = payload?.notes ?? null;
      const image_base64 = payload?.image_base64 ?? null;

      workGroup.evidence_docs = { id: Math.floor(Math.random() * 1000000), notes, image_base64, uploaded_at: new Date() }; //Generate random ID or use a proper method in real implementation
      workOrder.status = "PENDING_QC";

      processed_ids.push(idForTracking);
      continue;
    }

    // Should never hit, but safe:
    failed_ids.push(idForTracking);
  }

  return res.status(200).json({
    success: true,
    processed_ids,
    failed_ids,
  });
});

export default router;