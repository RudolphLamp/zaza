import { Router, Request, Response } from "express";
import * as dataTypes from "./interfaces.js";


/*
  Everywhere we see work_order replace with work_group *in the api functions
  Everywhere we see worker repace with group_member

  IMPORTANT Logic notes:
  Note one work order is assigned to one work group, but a work group can have multiple workers
  Workers can only be assigned to one work group at a time, but can be reassigned to different groups as needed
  Which means that a worker has only one workorder to work on at a time, 
  but can be moved to a different work order once their current one is completed or if priorities change
*/
// In-memory store for our mock data

// --- Mock Data ---

const workers: dataTypes.group_member[] = [
    { sa_id_number: "1", firstName: "John", lastName: "Doe", availability: "FREE", skill_type: "Plumbing"},
    { sa_id_number: "2", firstName: "Jane", lastName: "Smith", availability: "BUSY", skill_type: "Road Maintenance"},
];

const group_members: dataTypes.group_member[] = [
    { sa_id_number: "1", firstName: "John", lastName: "Doe", availability: "FREE", skill_type: "Plumbing", group_id: 201, role: "Technician"},
    { sa_id_number: "2", firstName: "Jane", lastName: "Smith", availability: "BUSY", skill_type: "Road Maintenance", group_id: 202, role: "Technician"},
];

const work_orders: dataTypes.work_order[] = [
  {
    work_order_id: 101,
    status: "PENDING",
    priority: "HIGH",
    fault: {
      location: { address: "42 Main St, Pretoria", gps: { lat: -25.7479, lng: 28.2293 } },
      description: "Burst pipe causing flooding",
      fault_type: "Water",
      reported_at: new Date("2024-06-01T10:00:00Z"),
    },
    created_at: new Date("2024-06-01T10:00:00Z"),
    category: "Water Maintenance",
  },
  {
    work_order_id: 102,
    status: "IN_PROGRESS",
    priority: "MEDIUM",
    fault: {
      location: { address: "100 Oak Ave, Johannesburg", gps: { lat: -26.2041, lng: 28.0473 } },
      description: "Large pothole reported",
      fault_type: "Roads",
      reported_at: new Date("2024-06-01T11:30:00Z"),
    },
    created_at: new Date("2024-06-01T11:30:00Z"),
    category: "Road Maintenance",
  },
];

const work_groups: dataTypes.work_group[] = [
  { 
    group_id: 201,
    work_order: work_orders[0],
    assigned_workers: [workers[0]],
    active: true,
  },
  {
    group_id: 202,
    work_order: work_orders[1],
    assigned_workers: [workers[0]],
    active: false,
  },
];

const equipment: dataTypes.equipment[] = [
    { equip_id: 501, name: "Excavator", status: "AVAILABLE", group_id: null, department: "Roads", category: "Heavy Machinery" },
    { equip_id: 502, name: "Generator", status: "IN_USE", group_id: 202, department: "Electrical", category: "Power Equipment" },
];

const notifications: dataTypes.notification[] = [
    { notification_id: 1001, worker_id: 1, message: "New job #102 assigned.", read: false },
    { notification_id: 1002, worker_id: 2, message: "Job #101 is now HIGH priority.", read: true },
];

const assigned_equipment: dataTypes.equipment[] = equipment.filter((e) => e.group_id !== null);
const vehicles: dataTypes.vehicle[] = [
    { vehicle_reg: "ABC123", make: "Toyota", model: "Hilux", colors: ["White"], status: "AVAILABLE", department: "Roads", group_id: 202 },
    { vehicle_reg: "XYZ789", make: "Ford", model: "Ranger", colors: ["Blue"], status: "IN_USE", department: "Water", group_id: 201 },
];

// -------------------- Helpers --------------------

const router = Router();

function toInt(value: unknown): number | null {
  const n = typeof value === "string" ? Number.parseInt(value, 10) : typeof value === "number" ? value : NaN;
  return Number.isFinite(n) ? n : null;
}

function findGroupByWorkOrderId(workOrderId: number): dataTypes.work_group | undefined {
  return work_groups.find((wg) => wg.work_order.work_order_id === workOrderId);
}

function isValidStatus(s: unknown): s is dataTypes.WorkOrderStatus {
  return s === dataTypes.WorkOrderStatus.PENDING || s === dataTypes.WorkOrderStatus.IN_PROGRESS || s === dataTypes.WorkOrderStatus.PENDING_QC || s === dataTypes.WorkOrderStatus.RESOLVED || s === dataTypes.WorkOrderStatus.CANCELLED;
}

function isValidAvailability(a: unknown): a is dataTypes.WorkerAvailability {
  return a === dataTypes.WorkerAvailability.AVAILABLE || a === dataTypes.WorkerAvailability.UNAVAILABLE || a === dataTypes.WorkerAvailability.ON_LEAVE;
}

// -------------------- Endpoints --------------------

/**
 * TODO: Transform to be a post request to get worker details by a list of sa_id_numbers.
 * SEE: BELOW under api outline -> router.post("/get-group-members", (req: Request, res: Response)
 * 
 * GET /workers?ids=1,2,3
 * Fetch worker details for a list of worker IDs.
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
 * TODO: Transform to be a helper function to get the work order for a work_group.
 * 
 * GET /work-orders/assigned/:workerId
 * Work orders for which this worker is a member of the work_group.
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
 * TODO: Transform to be a helper function to get work_order of a work_group by group_id.
 * 
 * GET /work-orders/:workOrderId/team
 * Returns group members (role, skill_type, availability) for this work order.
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
 * TODO: NEEDS TO BE UPDATED TO UPDATED TO SET GROUP AS ACTIVE
 * POST /work-orders/:workOrderId/start
 * Transitions work_order.status PENDING -> IN_PROGRESS.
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
 * TODO: check with dispatch team if this functionality is handled by them.
 * 
 * POST /work-orders/:workOrderId/complete
 * Stores evidence_docs on work_group and moves work_order to PENDING_QC.
 *
 * Body:
 *  { "notes": string|null, "image_base64": string|null }
 */
router.post("/work-orders/:workOrderId/complete", (req, res) => {
  const workOrderId = toInt(req.params.workOrderId);
  if (workOrderId === null) return res.status(400).json({ error: "workOrderId must be a number" });

  const wg = findGroupByWorkOrderId(workOrderId);
  if (!wg) return res.status(404).json({ error: "Work order not assigned to a group" });

  const notes = req.body?.notes ?? null;
  const image_base64 = req.body?.image_base64 ?? null;

  wg.evidence_docs = { group_id: wg.group_id, notes, image_base64, uploaded_at: new Date() }; //Generate random ID or use a proper method in real implementation

  const wo = work_orders.find((x) => x.work_order_id === workOrderId);
  if (wo) wo.status = "PENDING_QC";

  console.log(`Work order ${workOrderId} submitted for QC.`);
  return res.json({ success: true });
});

/**
 * TODO: Transform to be a post request to update group member availability by sa_id_number.
 * SEE: BELOW under api outline -> router.post("/update-worker-availability", (req: Request, res: Response)
 * 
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
 * TODO: Transform to be a post request to get group member notifications by sa_id_number.
 * GET /workers/:workerId/notifications
 */
router.get("/workers/:workerId/notifications", (req, res) => {
  const workerId = toInt(req.params.workerId);
  if (workerId === null) return res.status(400).json({ error: "workerId must be a number" });

  const workerNotifications = notifications.filter((n) => n.worker_id === workerId);
  return res.json(workerNotifications);
});



/**
 * TODO: Transform to be a helper function to get equipment by group_id.
 * GET /work-orders/:workOrderId/equipment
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
 * TODO: Transform to be a helper function to get vehicles by group_id.
 * GET /work-orders/:workOrderId/vehicles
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

/*
* API Endpoint outline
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
});

router.post("/get-work-group", (req: Request, res: Response) => {
  /*
    Expected body:
    {
      group_id: number //ID of the work group to fetch details for
    }
    Will implicitly fetch work order, group members, assigned equipment and vehicles, and any evidence docs for this group.
    Expected response:
    {
      status: "success" | "error",
      data: work_group | null,
      error?: string
    }
  */
});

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
});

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
});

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
});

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

      wg.evidence_docs = { group_id: wg.group_id, notes, image_base64, uploaded_at: new Date() }; //Generate random ID or use a proper method in real implementation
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