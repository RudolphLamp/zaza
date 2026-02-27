import { Router } from "express";
import * as dataTypes from "./interfaces.js";
// In-memory store for our mock data

// --- Mock Data ---

const workers: dataTypes.worker[] = [
    { id: 1, firstName: "John", lastName: "Doe", phone: "082-123-4567", available: "FREE", location: { address: "42 Main St, Pretoria", gps: { lat: -25.7479, lng: 28.2293 } }, skillType: "Plumbing"},
    { id: 2, firstName: "Jane", lastName: "Smith", phone: "083-765-4321", available: "BUSY", location: { address: "100 Oak Ave, Johannesburg", gps: { lat: -26.2041, lng: 28.0473 } }, skillType: "Road Maintenance"},
];

const workOrder: dataTypes.workOrder[] = [
  {
    id: 101,
    assignedWorkers: [
      workers.find(w => w.id === 1)!, // Assuming worker with id 1 exists
      workers.find(w => w.id === 2)!, // Assuming worker with id 2 exists
    ],
    status: "PENDING",
    priority: "HIGH",
    fault: {
      location: { address: "42 Main St, Pretoria", gps: { lat: -25.7479, lng: 28.2293 } },
      description: "Burst pipe causing flooding",
      faultType: "Water",
      reportedAt: new Date("2024-06-01T10:00:00Z"),
    },
    dateCreated: new Date("2024-06-01T10:00:00Z"),
  },
  {
    id: 102,
    assignedWorkers: [workers.find(w => w.id === 1)!], // Assuming worker with id 1 exists
    status: "IN_PROGRESS",
    priority: "MEDIUM",
    fault: {
      location: { address: "100 Oak Ave, Johannesburg", gps: { lat: -26.2041, lng: 28.0473 } },
      description: "Large pothole reported",
      faultType: "Roads",
      reportedAt: new Date("2024-06-01T11:30:00Z"),
    },
    dateCreated: new Date("2024-06-01T11:30:00Z"),
  },
];

const equipment: dataTypes.equipment[] = [
    { id: 501, name: "Excavator", status: "AVAILABLE", assignedWorkOrderId: null, department: "Roads", category: "Heavy Machinery" },
    { id: 502, name: "Generator", status: "IN_USE", assignedWorkOrderId: 102, department: "Electrical", category: "Power Equipment" },
];

const notifications: dataTypes.notification[] = [
    { notificationId: 1001, workerId: 1, message: "New job #102 assigned.", read: false },
    { notificationId: 1002, workerId: 2, message: "Job #101 is now HIGH priority.", read: true },
];


const router = Router();

// --- API Endpoints ---

// Get worker data
router.get("/workers", (req, res) => {
  const ids = (req.query.ids as string)?.split(',').map(Number);
  if (!ids || ids.length === 0) {
    return res.status(400).json({ error: "worker_ids query parameter is required" });
  }
  const workerDetails = workers.filter(w => ids.includes(w.id));
  res.json(workerDetails);
});

// Get assigned jobs for a worker
router.get("/jobs/assigned/:workerId", (req, res) => {
  const workerId = parseInt(req.params.workerId, 10);
  const assignedJobs = workOrder.filter(j => j.assignedWorkers.find(w => w.id === workerId));
  res.json(assignedJobs);
});

// Get team for a job
router.get("/jobs/:jobId/team", (req, res) => {
    const jobId = parseInt(req.params.jobId, 10);
    const job = workOrder.find(j => j.id === jobId);
    if (!job) {
        return res.status(404).json({ error: "Job not found" });
    }
    res.json(job.assignedWorkers.map(w => w.id));
});

// Start a job
router.post("/jobs/:jobId/start", (req, res) => {
    const jobId = parseInt(req.params.jobId, 10);
    const job = workOrder.find(j => j.id === jobId);
    if (!job) {
        return res.status(404).json({ error: "Job not found" });
    }

    //Validation
    if (job.status !== "PENDING") {
        return res.status(400).json({ error: `Job is already ${job.status} and cannot be started.` });
    }

    job.status = "IN_PROGRESS";
    // In a real app, this would notify the Dispatch service
    res.json(job);
});

// Submit completion evidence
router.post("/jobs/:jobId/complete", (req, res) => {
    const jobId = parseInt(req.params.jobId, 10);
    const { notes, image_base64 } = req.body;
    const job = workOrder.find(j => j.id === jobId);

    if (!job) {
        return res.status(404).json({ error: "Job not found" });
    }

    job.status = "PENDING_QC";
    job.evidence = { id: (job.evidence?.id || 0) + 1, notes, imageBase64: image_base64, uploadedAt: new Date() };
    
    // In a real app, this would notify the Dispatch service
    console.log(`Job ${jobId} submitted for Quality Check with notes and image.`);
    res.json({ success: true });
});

// Update worker availability
router.put("/workers/:workerId/status", (req, res) => {
    const workerId = parseInt(req.params.workerId, 10);
    const { available } = req.body; // e.g., "FREE", "BUSY", "ON_BREAK"
    const worker = workers.find(w => w.id === workerId);

    if (!worker) {
        return res.status(404).json({ error: "Worker not found" });
    }
    if (!["FREE", "BUSY", "ON_BREAK"].includes(available)) {
        return res.status(400).json({ error: "Invalid available value provided." });
    }

    worker.available = available;
    res.json({ success: true });
});

// Get Worker Notifications
router.get("/workers/:workerId/notifications", (req, res) => {
    const workerId = parseInt(req.params.workerId, 10);
    const workerNotifications = notifications.filter(n => n.workerId === workerId);
    res.json(workerNotifications);
});



/**
 * POST /field-ops/sync
 * Receives a batch of updates from a field worker's device.
 */
router.post("/sync", (req, res) => {
  const { worker_id, updates } = req.body;

  if (!worker_id || !Array.isArray(updates)) {
    return res.status(400).json({ error: "Invalid sync payload" });
  }

  console.log(`Received sync from worker ${worker_id}`, updates);

  const processed_ids = [];
  const failed_ids = [];
  const validActions = ["UPDATE_STATUS", "COMPLETE_JOB"];
  const validStatuses = ["PENDING", "IN_PROGRESS", "PENDING_QC", "RESOLVED", "CANCELLED"];

  for (const update of updates) {
    const { job_id, action, payload, local_id } = update;
    const jobIndex = workOrder.findIndex((j) => j.id === job_id);

    // --- Validation ---
    if (jobIndex === -1) {
      failed_ids.push(local_id || job_id);
      continue;
    }
    if (!validActions.includes(action)) {
      failed_ids.push(local_id || job_id);
      continue;
    }
    if (!payload || !validStatuses.includes(payload.status)) {
        failed_ids.push(local_id || job_id);
        continue;
    }
    // --- End Validation ---

    // If validation passes, apply the update
    if (action === "UPDATE_STATUS" || action === "COMPLETE_JOB") {
      workOrder[jobIndex].status = payload.status;
      console.log(`Updated ${job_id} status to ${payload.status}`);
    }
    
    processed_ids.push(local_id || job_id);
  }

  res.status(200).json({
    success: true,
    processed_ids,
    failed_ids,
  });
});


export default router;