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
 * Retrieves basic details for one or more workers by their SA ID numbers.
 * Returns empty array if no IDs match.
 */
router.get("/workers", (req, res) => {
  const raw = req.query.ids;
  const ids = typeof raw === "string" ? raw.split(",").map((x) => String(x.trim())).filter(Number.isFinite) : [];

  if (!ids.length) {
    return res.status(400).json({ error: "ids query parameter is required (e.g. ?ids=1,2)" });
  }

  const workerDetails = workers.filter((w) => ids.includes(w.sa_id_number));
  return res.json(workerDetails);
});

/**
 * GET /work-orders/assigned/:workerId
 * Returns all work orders currently assigned to any work group that includes this worker.
 * A worker belongs to only one group at a time in practice.
 */
router.get("/work-orders/assigned/:workerId", (req, res) => {
  const workerId = req.params.workerId;
  if (workerId === undefined || workerId === null) return res.status(400).json({ error: "workerId must be a string" });

  // 1) groups this worker belongs to
  const groupIds = group_members.filter((gm) => gm.sa_id_number === workerId).map((gm) => gm.group_id);

  // 2) work orders linked to those groups
  const workOrderIds = work_groups.filter((wg) => groupIds.includes(wg.group_id)).map((wg) => wg.work_order.work_order_id);

  // 3) full work order records
  const assigned = work_orders.filter((wo) => workOrderIds.includes(wo.work_order_id));

  return res.json(assigned);
});

/**
 * GET /work-orders/:workOrderId/team
 * Lists all group members assigned to the work group responsible for this work order,
 * including their role, skill type and current availability status.
 */
router.get("/work-orders/:workOrderId/team", (req, res) => {
  const workOrderId = toInt(req.params.workOrderId);
  if (workOrderId === null) return res.status(400).json({ error: "workOrderId must be a number" });

  const wg = findGroupByWorkOrderId(workOrderId);
  if (!wg) return res.status(404).json({ error: "Work order not assigned to a group" });

  const team = group_members
    .filter((gm) => gm.group_id === wg.group_id)
    .map((gm) => {
      const w = workers.find((x) => x.sa_id_number === gm.sa_id_number);
      return {
        group_id: gm.group_id,
        worker_id: gm.sa_id_number,
       // name: w?.name ?? null,
       // phone: w?.phone ?? null,
        role: gm.role,
        skill_type: gm.skill_type,
        availability: gm.availability,
      };
    });

  return res.json(team);
});

/**
* POST /work-orders/:workOrderId/start
 * Moves a PENDING work order to IN_PROGRESS status.
 * Fails if the work order is not in PENDING state or doesn't exist.
 * (TODO: should also mark the corresponding work group as active)
 */
router.post("/work-orders/:workOrderId/start", (req, res) => {
  const workOrderId = toInt(req.params.workOrderId);
  if (workOrderId === null) return res.status(400).json({ error: "workOrderId must be a number" });

  const wo = work_orders.find((x) => x.work_order_id === workOrderId);
  if (!wo) return res.status(404).json({ error: "Work order not found" });

  if (wo.status !== "PENDING") {
    return res.status(400).json({ error: `Work order is ${wo.status} and cannot be started.` });
  }

  wo.status = "IN_PROGRESS";
  return res.json(wo);
});

/**
 * POST /work-orders/:workOrderId/complete
 * Submits completion evidence (notes + optional photo) for a work order.
 * Updates the work group with evidence docs and moves work order to PENDING_QC.
 * Accepts { notes?: string | null, image_base64?: string | null }
 */
router.post("/work-orders/:workOrderId/complete", (req, res) => {
  const workOrderId = toInt(req.params.workOrderId);
  if (workOrderId === null) return res.status(400).json({ error: "workOrderId must be a number" });

  const wg = findGroupByWorkOrderId(workOrderId);
  if (!wg) return res.status(404).json({ error: "Work order not assigned to a group" });

  const notes = req.body?.notes ?? null;
  const image_base64 = req.body?.image_base64 ?? null;

  wg.evidence_docs = { id: 1, notes, image_base64, uploaded_at: new Date() }; //Generate random ID or use a proper method in real implementation

  const wo = work_orders.find((x) => x.work_order_id === workOrderId);
  if (wo) wo.status = "PENDING_QC";

  console.log(`Work order ${workOrderId} submitted for QC.`);
  return res.json({ success: true });
});

/**
 * PUT /workers/:workerId/status
 * Updates a worker's availability status (FREE, BUSY, ON_BREAK).
 * Also synchronizes the status across all their group_membership records.
 */
router.put("/workers/:workerId/status", (req, res) => {
  const workerId = req.params.workerId;
  //if (workerId === null) return res.status(400).json({ error: "workerId must be a number" });

  const availability = req.body?.availability;
  if (!isValidAvailability(availability)) {
    return res.status(400).json({ error: "Invalid availability. Use FREE, BUSY, or ON_BREAK." });
  }

  const w = workers.find((x) => x.sa_id_number === workerId);
  if (!w) return res.status(404).json({ error: "Worker not found" });

  w.availability = availability;

  // (Optional) keep group_members availability in sync too:
  for (const gm of group_members) {
    if (gm.sa_id_number === workerId) gm.availability = availability;
  }

  return res.json({ success: true });
});

/**
 * GET /workers/:workerId/notifications
 * Returns all notifications targeted to this worker (by sa_id_number).
 */
router.get("/workers/:workerId/notifications", (req, res) => {
  const workerId = toInt(req.params.workerId);
  if (workerId === null) return res.status(400).json({ error: "workerId must be a number" });

  const workerNotifications = notifications.filter((n) => n.worker_id === workerId);
  return res.json(workerNotifications);
});



/**
 * GET /work-orders/:workOrderId/equipment
 * Lists all equipment pieces currently assigned to the work group
 * responsible for this work order.
 * (Optional) equipment assigned to this work order's group.
 */
router.get("/work-orders/:workOrderId/equipment", (req, res) => {
  const workOrderId = toInt(req.params.workOrderId);
  if (workOrderId === null) return res.status(400).json({ error: "workOrderId must be a number" });

  const wg = findGroupByWorkOrderId(workOrderId);
  if (!wg) return res.status(404).json({ error: "Work order not assigned to a group" });

  const equipIds = assigned_equipment.filter((ae) => ae.group_id === wg.group_id).map((ae) => ae.equip_id);
  const equip = equipment.filter((e) => equipIds.includes(e.equip_id));

  return res.json(equip);
});

/**
 * GET /work-orders/:workOrderId/vehicles
 * Returns vehicles currently assigned to the work group handling this work order.
 * (Optional) vehicles assigned to this work order's group.
 */
router.get("/work-orders/:workOrderId/vehicles", (req, res) => {
  const workOrderId = toInt(req.params.workOrderId);
  if (workOrderId === null) return res.status(400).json({ error: "workOrderId must be a number" });

  const wg = findGroupByWorkOrderId(workOrderId);
  if (!wg) return res.status(404).json({ error: "Work order not assigned to a group" });

  //const regs = assigned_vehicles.filter((av) => av.group_id === wg.group_id).map((av) => av.vehicle_reg);
  const veh = vehicles.filter((v) => v.group_id === wg.group_id);

  return res.json(veh);
});

/**
 * POST /sync   (Offline sync)
 * Offline sync endpoint for mobile clients.
 * Processes batched actions: UPDATE_STATUS or SUBMIT_EVIDENCE.
 * Returns which updates succeeded and which failed (by local_id or work_order_id).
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

    const wo = work_orders.find((x) => x.work_order_id === work_order_id);
    const wg = findGroupByWorkOrderId(work_order_id);

    if (!wo || !wg) {
      failed_ids.push(idForTracking);
      continue;
    }

    if (action === "UPDATE_STATUS") {
      const nextStatus = payload?.status;
      if (!isValidStatus(nextStatus)) {
        failed_ids.push(idForTracking);
        continue;
      }
      wo.status = nextStatus;
      processed_ids.push(idForTracking);
      continue;
    }

    if (action === "SUBMIT_EVIDENCE") {
      const notes = payload?.notes ?? null;
      const image_base64 = payload?.image_base64 ?? null;

      wg.evidence_docs = { id: Math.floor(Math.random() * 1000000), notes, image_base64, uploaded_at: new Date() }; //Generate random ID or use a proper method in real implementation
      wo.status = "PENDING_QC";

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