import { Router, Request, Response, response } from "express";
import * as dataTypes from "./interfaces";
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
 * TODO: Transform to be a post request to get worker details by a list of sa_id_numbers.
 * SEE: BELOW under api outline -> router.post("/get-group-members", (req: Request, res: Response)
 * 
 * GET /workers?ids=1,2,3
 * Retrieves basic details for one or more workers by their SA ID numbers.
 * Returns empty array if no IDs match.
 */
router.get("/workers", (req, res) => {
  return res.status(400).json({ status: "error", data: null, error: "Needs to be updated to a POST endpoint that accepts a list of sa_id_numbers in the body" });
  const raw = req.query.ids;
  const ids = typeof raw === "string" ? raw.split(",").map((idString) => String(idString.trim())).filter(Number.isFinite) : [];

  if (!ids.length) {
    return res.status(400).json({ error: "ids query parameter is required (e.g. ?ids=1,2)" });
  }

  const workerDetails = workers.filter((worker) => ids.includes(worker.sa_id_number));
  return res.json(workerDetails);
});

/**
 * TODO: Transform to be a helper function to get the work order for a work_group.
 * 
 * GET /work-orders/assigned/:workerId
 * Returns all work orders currently assigned to any work group that includes this worker.
 * A worker belongs to only one group at a time in practice.
 */
router.get("/work-orders/assigned/:workerId", (req, res) => {
  return res.status(400).json({ status: "error", data: null, error: "Needs to be transformed to a helper function" });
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
 * TODO: Transform to be a helper function to get work_order of a work_group by group_id.
 * 
 * GET /work-orders/:workOrderId/team
 * Lists all group members assigned to the work group responsible for this work order,
 * including their role, skill type and current availability status.
 */
router.get("/work-orders/:workOrderId/team", (req, res) => {
  return res.status(400).json({ status: "error", data: null, error: "Needs to be transformed to a helper function" });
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
* POST /work-orders/:workOrderId/start
 * Moves a PENDING work order to IN_PROGRESS status.
 * Fails if the work order is not in PENDING state or doesn't exist.
 * (TODO: should also mark the corresponding work group as active)
 */
router.post("/work-orders/:workOrderId/start", (req, res) => {
  return res.status(400).json({ status: "error", error: "Needs to be updated to a POST endpoint that accepts group_id and active status in the body" });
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
 * TODO: check with dispatch team if this functionality is handled by them.
 * 
 * POST /work-orders/:workOrderId/complete
 * ALSO see below under api outline -> router.post("/submit-evidence", (req: Request, res: Response) for a 
 * more specific evidence submission endpoint that may be used instead or in conjunction with this one.
 * Submits completion evidence (notes + optional photo) for a work order.
 * Updates the work group with evidence docs and moves work order to PENDING_QC.
 * Accepts { notes?: string | null, image_base64?: string | null }
 */
router.post("/work-orders/:workOrderId/complete", (req, res) => {
  return res.status(400).json({ status: "error", error: "Needs checking with dispatch" });
  const workOrderId = toInt(req.params.workOrderId);
  if (workOrderId === null) return res.status(400).json({ error: "workOrderId must be a number" });

  const workGroup = findGroupByWorkOrderId(workOrderId);
  if (!workGroup) return res.status(404).json({ error: "Work order not assigned to a group" });

  const notes = req.body?.notes ?? null;
  const image_base64 = req.body?.image_base64 ?? null;

  workGroup.evidence_docs = { group_id: workGroup.group_id, notes, image_base64, uploaded_at: new Date() }; //Generate random ID or use a proper method in real implementation

  const workOrder = work_orders.find((workOrder) => workOrder.work_order_id === workOrderId);
  if (workOrder) workOrder.status = "PENDING_QC";

  console.log(`Work order ${workOrderId} submitted for QC.`);
  return res.json({ success: true });
});

/**
 * PUT /workers/:workerId/status
 * Updates a worker's availability status (FREE, BUSY, ON_BREAK).
 * Also synchronizes the status across all their group_membership records.
 * TODO: Transform to be a post request to update group member availability by sa_id_number.
 * SEE: BELOW under api outline -> router.post("/update-worker-availability", (req: Request, res: Response)
 */
router.put("/workers/:workerId/status", (req, res) => {
  return res.status(400).json({ status: "error", error: "Needs to be updated to a POST endpoint that accepts sa_id_number and availability in the body" });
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
 * Returns all notifications targeted to this worker (by sa_id_number).
 * Notifications will be something we can work on later. After 7 March.
 */
router.get("/workers/:workerId/notifications", (req, res) => {
  return res.status(400).json({ status: "error", data: null, error: "Needs to be updated to a POST endpoint that accepts sa_id_number in the body" });
  const workerId = toInt(req.params.workerId);
  if (workerId === null) return res.status(400).json({ error: "workerId must be a number" });

  const workerNotifications = notifications.filter((notification) => notification.worker_id === workerId);
  return res.json(workerNotifications);
});



/**
 * TODO: Transform to be a helper function to get equipment by group_id.
 * GET /work-orders/:workOrderId/equipment
 * Lists all equipment pieces currently assigned to the work group
 * responsible for this work order.
 * (Optional) equipment assigned to this work order's group.
 */
router.get("/work-orders/:workOrderId/equipment", (req, res) => {
  return res.status(400).json({ status: "error", error: "Needs to be transformed to a helper function" });
  const workOrderId = toInt(req.params.workOrderId);
  if (workOrderId === null) return res.status(400).json({ error: "workOrderId must be a number" });

  const workGroup = findGroupByWorkOrderId(workOrderId);
  if (!workGroup) return res.status(404).json({ error: "Work order not assigned to a group" });

  const equipIds = assigned_equipment.filter((assignment) => assignment.group_id === workGroup.group_id).map((assignment) => assignment.equip_id);
  const equip = equipment.filter((equipmentItem) => equipIds.includes(equipmentItem.equip_id));

  return res.json(equip);
});

/**
 * TODO: Transform to be a helper function to get vehicles by group_id.
 * GET /work-orders/:workOrderId/vehicles
 * Returns vehicles currently assigned to the work group handling this work order.
 * (Optional) vehicles assigned to this work order's group.
 */
router.get("/work-orders/:workOrderId/vehicles", (req, res) => {
  return res.status(400).json({ status: "error", error: "Needs to be transformed to a helper function" });
  const workOrderId = toInt(req.params.workOrderId);
  if (workOrderId === null) return res.status(400).json({ error: "workOrderId must be a number" });

  const workGroup = findGroupByWorkOrderId(workOrderId);
  if (!workGroup) return res.status(404).json({ error: "Work order not assigned to a group" });

  //const regs = assigned_vehicles.filter((av) => av.group_id === workGroup.group_id).map((av) => av.vehicle_reg);
  const foundVehicle = vehicles.filter((vehicle) => vehicle.group_id === workGroup.group_id);

  return res.json(foundVehicle);
});

/*
* API Endpoint outline
* Retrives group membership details for one or more workers by their SA ID numbers, with optional filtering by group ID.
* Can optionally filter to members of a specific group if group_id is provided.
* Details for below endpoints need to be filled in, but this is the general idea of what we need to support for the MVP.
*/
router.post("/get-group-members", (req: Request, res: Response) => {
  /*
    Expected body:
    { 
      "sa_id_numbers": string[] //List of worker IDs to fetch group member details. Will query group member and user tables.
      "group_id"?: number //Optional group ID to filter by. If provided, only returns group member details for members of this group. 
    }
    Expected response:
    {
      status: "success" | "error",
      data: group_member[] | null,
      error?: string
    }
  */
  return res.status(400).json({ status: "error", data: null, error: "Not implemented yet" });
});

/**
 * Post /get-work-group
 * Fetches complete details of a work group, including:
 * - the assigned work order
 * - current group members
 * - assigned equipment
 * - assigned vehicles
 * - any submitted evidence docs
*/
router.post("/get-work-group", (req: Request, res: Response) => {
  /*
    Expected body:
    {
      group_id: number //ID of the work group to fetch details for
    }
    Expected response:
    {
      status: "success" | "error",
      data: work_group | null,
      error?: string
    }
  */
  return res.status(400).json({ status: "error", data: null, error: "Not implemented yet" });
});

/**
 * POST /update-worker-availability
 * Updates the availability status of a single worker
*/
router.post("/update-worker-availability", (req: Request, res: Response) => {
  /*
    Expected body:
    {
      sa_id_number: string, //ID of the worker to update availability for
      availability: string //New availability status for the worker, e.g. "FREE", "BUSY", "ON_BREAK"
    }
    Expected response:
    {
      status: "success" | "error",
      error?: string
    }
  */
  return res.status(400).json({ status: "error", error: "Not implemented yet" });
});

/**
 * POST /assign-unassign-equipment
 * Toggles assignment of a piece of equipment to/from a work group.
 * Rules:
 *  - Only team leaders can assign/unassign
 *  - Equipment already assigned to another group cannot be taken 
 *  - Calling on already assigned equipment -> unassigns it (toggle)
*/
router.post("/assign-unassign-equipment", (req: Request, res: Response) => {
  /*
    Expected body:
    {
      group_id: number, //ID of the work group to assign equipment to
      equip_id: number //ID of the equipment to assign to the group
      sa_id_number: string //ID of the worker making the assignment, used for authorization (only team leader can assign equipment)
    }
    NB: Only team leader should be able to assign equipment.
    If an equipment is already assigned to another group, it should not be able to be assigned until it is unassigned from the previous group.
    If the equipment is alread assigned to the same group it should be unassigned (toggle behavior).
    Expected response:
    {
      status: "success" | "error",
      message?: string, //Optional message to provide more details about the result of the operation (e.g. "Equipment assigned successfully", "Equipment unassigned successfully", "Equipment is currently assigned to another group and cannot be assigned", etc.)
      error?: string
    }
  */
  return res.status(400).json({ status: "error", error: "Not implemented yet" });
});

/**
 * POST /assign-unassign-vehicle
 * Toggles assignment of a vehicle to/from a work group.
 * Rules:
 *  - Only team leaders can assign/unassign
 *  - Vehicles already assigned to another group cannot be taken 
 *  - Calling on already assigned vehicle -> unassigns it (toggle)
*/
router.post("/assign-unassign-vehicle", (req: Request, res: Response) => {
  /*
    Expected body:
    {
      group_id: number, //ID of the work group to assign vehicle to
      vehicle_reg: string //Registration number of the vehicle to assign to the group
      sa_id_number: string //ID of the worker making the assignment, used for authorization (only team leader can assign vehicles)
    }
    NB: Only team leader should be able to assign vehicles.
    If a vehicle is already assigned to another group, it should not be able to be assigned until it is unassigned from the previous group.
    If the vehicle is alread assigned to the same group it should be unassigned (toggle behavior).
    Expected response:
    {
      status: "success" | "error",
      message?: string, //Optional message to provide more details about the result of the operation (e.g. "Vehicle assigned successfully", "Vehicle unassigned successfully", "Vehicle is currently assigned to another group and cannot be assigned", etc.)
      error?: string
    }
  */
  return res.status(400).json({ status: "error", error: "Not implemented yet" });
});

/**
 * POST /submit-evidence
 * Allows a team leader to submit completion evidence for their work group.
 * Updates group evidence docs and moves the associated work order to PENDING_QC.
*/
router.post("/submit-evidence", (req: Request, res: Response) => {
  /*
    Expected body:
    {
      sa_id_number: string, //ID of the worker submitting the evidence, used for authorization (only team leader can submit evidence)
      evidence:
      {
        group_id: number, //ID of the work group submitting the evidence
        image_base64: string, //May need to see how we want to handle image storage and retrieval, this is just a placeholder
        notes: string,
        uploaded_at: Date,
      }
    }
    NB: Only team leader should be able to submit evidence.
    Expected response:
    {
      status: "success" | "error",
      error?: string
    }
  */
  return res.status(400).json({ status: "error", error: "Not implemented yet" });
});

/**
 * Syncing may be done from the front end side since that is the side that will go offline.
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

      workGroup.evidence_docs = { group_id: workGroup.group_id, notes, image_base64, uploaded_at: new Date() }; //Generate random ID or use a proper method in real implementation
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