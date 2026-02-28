import { Router } from "express";

/**
 * Field Ops Router (Mock/In-memory)
 * Aligned to ERD:
 * - work_order(work_order_id, fault_id, worker_id, status, priority, category_id, created_at)
 * - work_group(group_id, work_order_id, evidence_docs)
 * - group_member(group_id, worker_id, role, skill_type, availability)
 * - assigned_equipment(group_id, equip_id) -> equipment(equip_id, equip_name, categories)
 * - assigned_vehicles(group_id, vehicle_reg) -> vehicles(vehicle_reg, make, model, colour)
 */

// -------------------- Mock “Tables” --------------------

type WorkOrderStatus = "PENDING" | "IN_PROGRESS" | "PENDING_QC" | "RESOLVED" | "CANCELLED";
type Availability = "FREE" | "BUSY" | "ON_BREAK";

type WorkOrder = {
  work_order_id: number;
  fault_id: number;
  worker_id: number; // primary assigned worker/team lead
  status: WorkOrderStatus;
  priority: "LOW" | "MEDIUM" | "HIGH";
  category_id: number;
  created_at: string; // ISO date string
};

type EvidenceDocs = { notes: string | null; image_base64: string | null };

type WorkGroup = {
  group_id: number;
  work_order_id: number;
  evidence_docs: EvidenceDocs;
};

type GroupMember = {
  group_id: number;
  worker_id: number;
  role: string;
  skill_type: string;
  availability: Availability;
};

type Worker = {
  worker_id: number;
  name: string;
  phone: string;
  availability: Availability;
};

type Equipment = {
  equip_id: number;
  equip_name: string;
  categories: string[];
  status: "AVAILABLE" | "IN_USE" | "MAINTENANCE";
};

type AssignedEquipment = { group_id: number; equip_id: number };

type Vehicle = {
  vehicle_reg: string;
  make: string;
  model: string;
  colour: string;
};

type AssignedVehicle = { group_id: number; vehicle_reg: string };

type Notification = {
  notification_id: number;
  worker_id: number;
  message: string;
  read: boolean;
};

const work_orders: WorkOrder[] = [
  {
    work_order_id: 101,
    fault_id: 201,
    worker_id: 1,
    status: "PENDING",
    priority: "HIGH",
    category_id: 1,
    created_at: "2026-02-26T10:00:00Z",
  },
  {
    work_order_id: 102,
    fault_id: 202,
    worker_id: 1,
    status: "IN_PROGRESS",
    priority: "MEDIUM",
    category_id: 2,
    created_at: "2026-02-27T11:00:00Z",
  },
];

const work_groups: WorkGroup[] = [
  { group_id: 1, work_order_id: 101, evidence_docs: { notes: null, image_base64: null } },
  { group_id: 2, work_order_id: 102, evidence_docs: { notes: null, image_base64: null } },
];

const group_members: GroupMember[] = [
  { group_id: 1, worker_id: 1, role: "Team Lead", skill_type: "Plumber", availability: "FREE" },
  { group_id: 1, worker_id: 2, role: "Assistant", skill_type: "General", availability: "BUSY" },
  { group_id: 2, worker_id: 1, role: "Team Lead", skill_type: "Electrician", availability: "FREE" },
];

const workers: Worker[] = [
  { worker_id: 1, name: "John Doe", phone: "082-123-4567", availability: "FREE" },
  { worker_id: 2, name: "Jane Smith", phone: "083-765-4321", availability: "BUSY" },
];

const equipment: Equipment[] = [
  { equip_id: 501, equip_name: "Excavator", categories: ["Water", "Roads"], status: "AVAILABLE" },
  { equip_id: 502, equip_name: "Generator", categories: ["Electricity"], status: "IN_USE" },
];

const assigned_equipment: AssignedEquipment[] = [{ group_id: 2, equip_id: 502 }];

const vehicles: Vehicle[] = [
  { vehicle_reg: "CA123-456", make: "Toyota", model: "Hilux", colour: "White" },
  { vehicle_reg: "GP987-654", make: "Ford", model: "Ranger", colour: "Blue" },
];

const assigned_vehicles: AssignedVehicle[] = [{ group_id: 1, vehicle_reg: "CA123-456" }];

const notifications: Notification[] = [
  { notification_id: 1001, worker_id: 1, message: "New work order #102 assigned.", read: false },
];

// -------------------- Helpers --------------------

const router = Router();

function toInt(value: unknown): number | null {
  const n = typeof value === "string" ? Number.parseInt(value, 10) : typeof value === "number" ? value : NaN;
  return Number.isFinite(n) ? n : null;
}

function findGroupByWorkOrderId(workOrderId: number): WorkGroup | undefined {
  return work_groups.find((wg) => wg.work_order_id === workOrderId);
}

function isValidStatus(s: unknown): s is WorkOrderStatus {
  return s === "PENDING" || s === "IN_PROGRESS" || s === "PENDING_QC" || s === "RESOLVED" || s === "CANCELLED";
}

function isValidAvailability(a: unknown): a is Availability {
  return a === "FREE" || a === "BUSY" || a === "ON_BREAK";
}

// -------------------- Endpoints --------------------

/**
 * GET /workers?ids=1,2,3
 * Fetch worker details for a list of worker IDs.
 */
router.get("/workers", (req, res) => {
  const raw = req.query.ids;
  const ids = typeof raw === "string" ? raw.split(",").map((x) => Number(x.trim())).filter(Number.isFinite) : [];

  if (!ids.length) {
    return res.status(400).json({ error: "ids query parameter is required (e.g. ?ids=1,2)" });
  }

  const workerDetails = workers.filter((w) => ids.includes(w.worker_id));
  return res.json(workerDetails);
});

/**
 * GET /work-orders/assigned/:workerId
 * Work orders for which this worker is a member of the work_group.
 */
router.get("/work-orders/assigned/:workerId", (req, res) => {
  const workerId = toInt(req.params.workerId);
  if (workerId === null) return res.status(400).json({ error: "workerId must be a number" });

  // 1) groups this worker belongs to
  const groupIds = group_members.filter((gm) => gm.worker_id === workerId).map((gm) => gm.group_id);

  // 2) work orders linked to those groups
  const workOrderIds = work_groups.filter((wg) => groupIds.includes(wg.group_id)).map((wg) => wg.work_order_id);

  // 3) full work order records
  const assigned = work_orders.filter((wo) => workOrderIds.includes(wo.work_order_id));

  return res.json(assigned);
});

/**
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
      const w = workers.find((x) => x.worker_id === gm.worker_id);
      return {
        group_id: gm.group_id,
        worker_id: gm.worker_id,
        name: w?.name ?? null,
        phone: w?.phone ?? null,
        role: gm.role,
        skill_type: gm.skill_type,
        availability: gm.availability,
      };
    });

  return res.json(team);
});

/**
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

  wg.evidence_docs = { notes, image_base64 };

  const wo = work_orders.find((x) => x.work_order_id === workOrderId);
  if (wo) wo.status = "PENDING_QC";

  console.log(`Work order ${workOrderId} submitted for QC.`);
  return res.json({ success: true });
});

/**
 * PUT /workers/:workerId/status
 * Body: { "availability": "FREE" | "BUSY" | "ON_BREAK" }
 */
router.put("/workers/:workerId/status", (req, res) => {
  const workerId = toInt(req.params.workerId);
  if (workerId === null) return res.status(400).json({ error: "workerId must be a number" });

  const availability = req.body?.availability;
  if (!isValidAvailability(availability)) {
    return res.status(400).json({ error: "Invalid availability. Use FREE, BUSY, or ON_BREAK." });
  }

  const w = workers.find((x) => x.worker_id === workerId);
  if (!w) return res.status(404).json({ error: "Worker not found" });

  w.availability = availability;

  // (Optional) keep group_members availability in sync too:
  for (const gm of group_members) {
    if (gm.worker_id === workerId) gm.availability = availability;
  }

  return res.json({ success: true });
});

/**
 * GET /workers/:workerId/notifications
 */
router.get("/workers/:workerId/notifications", (req, res) => {
  const workerId = toInt(req.params.workerId);
  if (workerId === null) return res.status(400).json({ error: "workerId must be a number" });

  const workerNotifications = notifications.filter((n) => n.worker_id === workerId);
  return res.json(workerNotifications);
});

/**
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
 * GET /work-orders/:workOrderId/vehicles
 * (Optional) vehicles assigned to this work order's group.
 */
router.get("/work-orders/:workOrderId/vehicles", (req, res) => {
  const workOrderId = toInt(req.params.workOrderId);
  if (workOrderId === null) return res.status(400).json({ error: "workOrderId must be a number" });

  const wg = findGroupByWorkOrderId(workOrderId);
  if (!wg) return res.status(404).json({ error: "Work order not assigned to a group" });

  const regs = assigned_vehicles.filter((av) => av.group_id === wg.group_id).map((av) => av.vehicle_reg);
  const veh = vehicles.filter((v) => regs.includes(v.vehicle_reg));

  return res.json(veh);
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

      wg.evidence_docs = { notes, image_base64 };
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