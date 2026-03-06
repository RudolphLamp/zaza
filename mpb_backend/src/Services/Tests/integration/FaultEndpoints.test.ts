/**
 * Integration Tests — Fault Endpoints
 * /api/services/faults
 *
 * Tests the HTTP layer: status codes, response shapes, and error handling.
 * The repository layer is fully mocked — no real database connection required.
 *
 * Stack  : Supertest (HTTP assertions) + Jest (test runner)
 * Mocks  : mockFaultRepository stands in for the real DB repository
 *
 */

import request from "supertest";
import express, { Request, Response } from "express";

const {
    mockFaultRepository,
    resetAllMocks,
} = require("../mocks/mockRepositories");

const {
    mockCreateFaultBody,
    VALID_STATUSES,
    VALID_PRIORITIES,
    VALID_PARENT_CATEGORIES,
} = require("../mocks/mockData");

// =============================================================================
// Skeleton App
//
// =============================================================================

const VALID_STATUSES_LIST = ["Logged", "Pending", "In Progress", "Quality Check", "Resolved", "Closed"];
const VALID_PRIORITIES_LIST = ["LOW", "MED", "HIGH", "CRITICAL"];
const VALID_CATEGORIES_LIST = ["Water", "Electricity", "Roads", "Sanitation"];

const app = express();
app.use(express.json());

// POST /api/services/faults — Log a new fault
app.post("/api/services/faults", async (req: Request, res: Response) => {
    const { user_id, parent_category, address, latitude } = req.body;

    if (!user_id)
        return res.status(400).json({ response: "user_id is required" });

    if (!parent_category)
        return res.status(400).json({ response: "parent_category is required" });

    if (!address && latitude === undefined)
        return res.status(400).json({
            response: "A fault must have a gps_id or location data (address and/or coordinates)",
        });

    try {
        const fault = await mockFaultRepository.create(req.body);
        return res.status(201).json({ response: fault });
    } catch {
        return res.status(500).json({ response: "Failed to create fault" });
    }
});

// GET /api/services/faults — Get all faults with optional filters
app.get("/api/services/faults", async (req: Request, res: Response) => {
    const { status, priority, parent_category } = req.query;

    if (status && !VALID_STATUSES_LIST.includes(status as string))
        return res.status(400).json({ response: "Invalid status filter" });

    if (priority && !VALID_PRIORITIES_LIST.includes(priority as string))
        return res.status(400).json({ response: "Invalid priority filter" });

    if (parent_category && !VALID_CATEGORIES_LIST.includes(parent_category as string))
        return res.status(400).json({ response: "Invalid parent_category filter" });

    try {
        const faults = await mockFaultRepository.findAll(req.query);
        return res.status(200).json({ response: faults });
    } catch {
        return res.status(500).json({ response: "Failed to fetch faults" });
    }
});

// GET /api/services/faults/:fault_id — Get a single fault
app.get("/api/services/faults/:fault_id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.fault_id as string);

    if (isNaN(id))
        return res.status(400).json({ response: "fault_id must be a number" });

    try {
        const fault = await mockFaultRepository.findById(id);
        if (!fault)
            return res.status(404).json({ response: "Fault not found" });

        return res.status(200).json({ response: fault });
    } catch {
        return res.status(500).json({ response: "Failed to retrieve fault" });
    }
});

// PUT /api/services/faults/:fault_id — Update a fault
app.put("/api/services/faults/:fault_id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.fault_id as string);
    const { status, priority } = req.body;

    if (isNaN(id))
        return res.status(400).json({ response: "fault_id must be a number" });

    if (status && !VALID_STATUSES_LIST.includes(status))
        return res.status(400).json({ response: "Invalid status value" });

    if (priority && !VALID_PRIORITIES_LIST.includes(priority))
        return res.status(400).json({ response: "Invalid priority value" });

    try {
        const fault = await mockFaultRepository.findById(id);
        if (!fault)
            return res.status(404).json({ response: "Fault not found" });

        const updated = await mockFaultRepository.update(id, req.body);

        if (status === "Resolved")
            updated.resolved_at = new Date().toISOString();

        return res.status(200).json({ response: updated });
    } catch {
        return res.status(500).json({ response: "Failed to update fault" });
    }
});

// DELETE /api/services/faults/:fault_id — Delete a fault
app.delete("/api/services/faults/:fault_id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.fault_id as string);

    if (isNaN(id))
        return res.status(400).json({ response: "fault_id must be a number" });

    try {
        const fault = await mockFaultRepository.findById(id);
        if (!fault)
            return res.status(404).json({ response: "Fault not found" });

        const deleted = await mockFaultRepository.delete(id);
        return res.status(200).json({ response: deleted });
    } catch {
        return res.status(500).json({ response: "Failed to delete fault" });
    }
});

// =============================================================================
// Tests
// =============================================================================

const BASE = "/api/services/faults";

beforeEach(() => resetAllMocks());

// -----------------------------------------------------------------------------
// POST /api/services/faults
// -----------------------------------------------------------------------------

describe("POST /api/services/faults — Log a New Fault", () => {

    it("should return 201 with a complete fault shape on a valid request", async () => {
        const res = await request(app)
            .post(BASE)
            .send(mockCreateFaultBody())
            .expect(201);

        expect(res.body.response.fault_id).toBeDefined();
        expect(typeof res.body.response.fault_id).toBe("number");
        expect(res.body.response.ref_num).toBeDefined();
        expect(typeof res.body.response.ref_num).toBe("string");
        expect(res.body.response.status).toBe("Logged");
        expect(mockFaultRepository.create).toHaveBeenCalledTimes(1);
    });

    it("should accept coordinates in place of an address", async () => {
        const body = mockCreateFaultBody({ address: undefined, latitude: -25.7479, longitude: 28.2293 });
        const res = await request(app).post(BASE).send(body).expect(201);
        expect(res.body.response).toBeDefined();
    });

    it("should return 400 if user_id is missing", async () => {
        const res = await request(app)
            .post(BASE)
            .send(mockCreateFaultBody({ user_id: undefined }))
            .expect(400);

        expect(res.body.response).toBe("user_id is required");
    });

    it("should return 400 if parent_category is missing", async () => {
        const res = await request(app)
            .post(BASE)
            .send(mockCreateFaultBody({ parent_category: undefined }))
            .expect(400);

        expect(res.body.response).toBe("parent_category is required");
    });

    it("should return 400 if neither address nor coordinates are provided", async () => {
        const res = await request(app)
            .post(BASE)
            .send(mockCreateFaultBody({ address: undefined, latitude: undefined, longitude: undefined }))
            .expect(400);

        expect(res.body.response).toContain("location data");
    });

    it("should return 500 if the repository throws", async () => {
        mockFaultRepository.create.mockRejectedValueOnce(new Error("DB error"));

        const res = await request(app)
            .post(BASE)
            .send(mockCreateFaultBody())
            .expect(500);

        expect(res.body.response).toBe("Failed to create fault");
    });
});

// -----------------------------------------------------------------------------
// GET /api/services/faults
// -----------------------------------------------------------------------------

describe("GET /api/services/faults — Get All Faults", () => {

    it("should return 200 with an array of faults", async () => {
        const res = await request(app).get(BASE).expect(200);

        expect(Array.isArray(res.body.response)).toBe(true);
        expect(res.body.response.length).toBeGreaterThan(0);
        expect(mockFaultRepository.findAll).toHaveBeenCalledTimes(1);
    });

    it("should return faults that include location data", async () => {
        const res = await request(app).get(BASE).expect(200);

        res.body.response.forEach((fault: any) => {
            expect(fault.latitude).toBeDefined();
            expect(fault.longitude).toBeDefined();
            expect(fault.address).toBeDefined();
        });
    });

    it("should return 400 for an invalid status filter", async () => {
        const res = await request(app).get(`${BASE}?status=INVALID`).expect(400);
        expect(res.body.response).toBe("Invalid status filter");
    });

    it("should return 400 for an invalid priority filter", async () => {
        const res = await request(app).get(`${BASE}?priority=URGENT`).expect(400);
        expect(res.body.response).toBe("Invalid priority filter");
    });

    it("should return 400 for an invalid parent_category filter", async () => {
        const res = await request(app).get(`${BASE}?parent_category=Gas`).expect(400);
        expect(res.body.response).toBe("Invalid parent_category filter");
    });

    it("should pass valid filters through to the repository", async () => {
        await request(app)
            .get(`${BASE}?status=Logged&priority=HIGH&parent_category=Water`)
            .expect(200);

        expect(mockFaultRepository.findAll).toHaveBeenCalledWith(
            expect.objectContaining({ status: "Logged", priority: "HIGH", parent_category: "Water" })
        );
    });

    it("should return 500 if the repository throws", async () => {
        mockFaultRepository.findAll.mockRejectedValueOnce(new Error("DB error"));

        const res = await request(app).get(BASE).expect(500);
        expect(res.body.response).toBe("Failed to fetch faults");
    });
});

// -----------------------------------------------------------------------------
// GET /api/services/faults/:fault_id
// -----------------------------------------------------------------------------

describe("GET /api/services/faults/:fault_id — Get Single Fault", () => {

    it("should return 200 with the full fault including location data", async () => {
        const res = await request(app).get(`${BASE}/7`).expect(200);

        expect(res.body.response.fault_id).toBe(7);
        expect(res.body.response.latitude).toBeDefined();
        expect(res.body.response.longitude).toBeDefined();
        expect(res.body.response.address).toBeDefined();
        expect(res.body.response.department_assigned).toBeDefined();
        expect(mockFaultRepository.findById).toHaveBeenCalledWith(7);
    });

    it("should return 404 when the repository returns null", async () => {
        mockFaultRepository.findById.mockResolvedValueOnce(null);

        const res = await request(app).get(`${BASE}/9999`).expect(404);
        expect(res.body.response).toBe("Fault not found");
    });

    it("should return 400 if fault_id is not a number", async () => {
        const res = await request(app).get(`${BASE}/not-a-number`).expect(400);
        expect(res.body.response).toBe("fault_id must be a number");
    });

    it("should return 500 if the repository throws", async () => {
        mockFaultRepository.findById.mockRejectedValueOnce(new Error("DB error"));

        const res = await request(app).get(`${BASE}/7`).expect(500);
        expect(res.body.response).toBe("Failed to retrieve fault");
    });
});

// -----------------------------------------------------------------------------
// PUT /api/services/faults/:fault_id
// -----------------------------------------------------------------------------

describe("PUT /api/services/faults/:fault_id — Update Fault", () => {

    it("should return 200 with the updated fault", async () => {
        const res = await request(app)
            .put(`${BASE}/7`)
            .send({ title: "Updated title", priority: "HIGH" })
            .expect(200);

        expect(res.body.response.fault_id).toBeDefined();
        expect(mockFaultRepository.update).toHaveBeenCalledWith(7, expect.objectContaining({ title: "Updated title" }));
    });

    it("should stamp resolved_at when status is set to Resolved", async () => {
        const res = await request(app)
            .put(`${BASE}/7`)
            .send({ status: "Resolved" })
            .expect(200);

        expect(res.body.response.resolved_at).not.toBeNull();
    });

    it("should NOT stamp resolved_at for non-Resolved status updates", async () => {
        const res = await request(app)
            .put(`${BASE}/7`)
            .send({ status: "In Progress" })
            .expect(200);

        expect(res.body.response.resolved_at).toBeNull();
    });

    it("should return 400 for an invalid status value", async () => {
        const res = await request(app)
            .put(`${BASE}/7`)
            .send({ status: "INVALID_STATUS" })
            .expect(400);

        expect(res.body.response).toBe("Invalid status value");
    });

    it("should return 400 for an invalid priority value", async () => {
        const res = await request(app)
            .put(`${BASE}/7`)
            .send({ priority: "URGENT" })
            .expect(400);

        expect(res.body.response).toBe("Invalid priority value");
    });

    it("should return 404 when the fault does not exist", async () => {
        mockFaultRepository.findById.mockResolvedValueOnce(null);

        const res = await request(app)
            .put(`${BASE}/9999`)
            .send({ title: "x" })
            .expect(404);

        expect(res.body.response).toBe("Fault not found");
    });

    it("should return 400 if fault_id is not a number", async () => {
        const res = await request(app)
            .put(`${BASE}/not-a-number`)
            .send({ title: "x" })
            .expect(400);

        expect(res.body.response).toBe("fault_id must be a number");
    });

    it("should return 500 if the repository throws", async () => {
        mockFaultRepository.update.mockRejectedValueOnce(new Error("DB error"));

        const res = await request(app)
            .put(`${BASE}/7`)
            .send({ priority: "LOW" })
            .expect(500);

        expect(res.body.response).toBe("Failed to update fault");
    });
});

// -----------------------------------------------------------------------------
// DELETE /api/services/faults/:fault_id
// -----------------------------------------------------------------------------

describe("DELETE /api/services/faults/:fault_id — Delete Fault", () => {

    it("should return 200 with the deleted fault_id and ref_num", async () => {
        const res = await request(app).delete(`${BASE}/7`).expect(200);

        expect(res.body.response.fault_id).toBeDefined();
        expect(typeof res.body.response.ref_num).toBe("string");
        expect(mockFaultRepository.delete).toHaveBeenCalledWith(7);
    });

    it("should return 404 when the fault does not exist", async () => {
        mockFaultRepository.findById.mockResolvedValueOnce(null);

        const res = await request(app).delete(`${BASE}/9999`).expect(404);
        expect(res.body.response).toBe("Fault not found");
    });

    it("should return 400 if fault_id is not a number", async () => {
        const res = await request(app).delete(`${BASE}/not-a-number`).expect(400);
        expect(res.body.response).toBe("fault_id must be a number");
    });

    it("should return 500 if the repository throws", async () => {
        mockFaultRepository.delete.mockRejectedValueOnce(new Error("DB error"));

        const res = await request(app).delete(`${BASE}/7`).expect(500);
        expect(res.body.response).toBe("Failed to delete fault");
    });
});

export { };