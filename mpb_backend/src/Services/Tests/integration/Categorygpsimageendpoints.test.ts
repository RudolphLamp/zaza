/**
 * Integration Tests — Fault Categories, GPS Location & Image Endpoints
 *
 * /api/services/fault_categories
 * /api/faults/:fault_id/gps_location
 * /api/faults/:fault_id/fault_images
 * /api/fault_images/:image_id
 *
 * Tests the HTTP layer: status codes, response shapes, and error handling.
 * The repository layer is fully mocked — no real database connection required.
 *
 * Stack  : Supertest (HTTP assertions) + Jest (test runner)
 * Mocks  : mockCategoryRepository, mockGpsRepository, mockImageRepository
 *
 */

import request from "supertest";
import express, { Request, Response } from "express";

const {
    mockCategoryRepository,
    mockGpsRepository,
    mockImageRepository,
    resetAllMocks,
} = require("../mocks/mockRepositories");

const {
    mockCreateFaultBody,
    VALID_PARENT_CATEGORIES,
    VALID_PRIORITIES,
    VALID_IMAGE_TYPES,
} = require("../mocks/mockData");

// =============================================================================
// Skeleton App============
// =============================================================================

const VALID_CATS = ["Water", "Electricity", "Roads", "Sanitation"];
const VALID_PRIS = ["LOW", "MED", "HIGH", "CRITICAL"];

const app = express();
app.use(express.json());

//============================================================================
// --- Fault Category Routes ---------------------------------------------------
//=================================================================================
// POST /api/services/fault_categories

app.post("/api/services/fault_categories", async (req: Request, res: Response) => {
    const { parent_category, subcategory_name, default_priority } = req.body;

    if (!parent_category)
        return res.status(400).json({ response: "parent_category is required" });

    if (!subcategory_name)
        return res.status(400).json({ response: "subcategory_name is required" });

    if (!VALID_CATS.includes(parent_category))
        return res.status(400).json({ response: "Invalid parent_category value" });

    if (default_priority && !VALID_PRIS.includes(default_priority))
        return res.status(400).json({ response: "Invalid default_priority value" });

    try {
        const category = await mockCategoryRepository.create(req.body);
        return res.status(201).json({ response: category });
    } catch {
        return res.status(500).json({ response: "Failed to create category" });
    }
});

// GET /api/services/fault_categories
app.get("/api/services/fault_categories", async (_req: Request, res: Response) => {
    try {
        const categories = await mockCategoryRepository.findAll();
        return res.status(200).json({ response: categories });
    } catch {
        return res.status(500).json({ response: "Failed to fetch categories" });
    }
});

// GET /api/services/fault_categories/:parent_category/:subcategory_name
app.get("/api/services/fault_categories/:parent_category/:subcategory_name", async (req: Request, res: Response) => {
    const { parent_category, subcategory_name } = req.params;

    try {
        const category = await mockCategoryRepository.findByKey(
            parent_category,
            decodeURIComponent(subcategory_name as string)
        );

        if (!category)
            return res.status(404).json({ response: "Category not found or inactive" });

        return res.status(200).json({ response: category });
    } catch {
        return res.status(500).json({ response: "Failed to retrieve category" });
    }
});

// PUT /api/services/fault_categories/:parent_category/:subcategory_name
app.put("/api/services/fault_categories/:parent_category/:subcategory_name", async (req: Request, res: Response) => {
    const { parent_category, subcategory_name } = req.params;
    const { default_priority, parent_category: newParent, subcategory_name: newSub } = req.body;

    if (newParent || newSub)
        return res.status(400).json({ response: "Cannot modify composite key" });

    if (default_priority && !VALID_PRIS.includes(default_priority))
        return res.status(400).json({ response: "Invalid default_priority value" });

    try {
        const category = await mockCategoryRepository.findByKey(
            parent_category,
            decodeURIComponent(subcategory_name as string)
        );

        if (!category)
            return res.status(404).json({ response: "Category not found or inactive" });

        const updated = await mockCategoryRepository.update(parent_category, subcategory_name, req.body);
        return res.status(200).json({ response: updated });
    } catch {
        return res.status(500).json({ response: "Failed to update category" });
    }
});

// DELETE /api/services/fault_categories/:parent_category/:subcategory_name
app.delete("/api/services/fault_categories/:parent_category/:subcategory_name", async (req: Request, res: Response) => {
    const { parent_category, subcategory_name } = req.params;

    try {
        const category = await mockCategoryRepository.findByKey(parent_category, subcategory_name);

        if (!category)
            return res.status(404).json({ response: "Category not found" });

        const deactivated = await mockCategoryRepository.deactivate(parent_category, subcategory_name);
        return res.status(200).json({ response: deactivated });
    } catch {
        return res.status(500).json({ response: "Failed to deactivate category" });
    }
});

// --- GPS Location Routes -----------------------------------------------------

// POST /api/faults/:fault_id/gps_location
app.post("/api/faults/:fault_id/gps_location", async (req: Request, res: Response) => {
    const id = parseInt(req.params.fault_id as string);
    const { latitude, longitude } = req.body;

    if (isNaN(id))
        return res.status(400).json({ status: "error", message: "fault_id must be a number", response: null });

    if (latitude === undefined)
        return res.status(400).json({ status: "error", message: "latitude is required", response: null });

    if (longitude === undefined)
        return res.status(400).json({ status: "error", message: "longitude is required", response: null });

    try {
        const existing = await mockGpsRepository.findByFaultId(id);

        if (existing)
            return res.status(409).json({ status: "error", message: "GPS location already exists for this fault", response: null });

        const gps = await mockGpsRepository.create({ fault_id: id, latitude, longitude });
        return res.status(201).json({ status: "success", message: "GPS location added successfully", response: gps });
    } catch {
        return res.status(500).json({ status: "error", message: "Failed to add GPS location", response: null });
    }
});

// GET /api/faults/:fault_id/gps_location
app.get("/api/faults/:fault_id/gps_location", async (req: Request, res: Response) => {
    const id = parseInt(req.params.fault_id as string);

    if (isNaN(id))
        return res.status(400).json({ status: "error", message: "fault_id must be a number", response: null });

    try {
        const gps = await mockGpsRepository.findByFaultId(id);

        if (!gps)
            return res.status(404).json({ status: "error", message: "GPS location not found for this fault", response: null });

        return res.status(200).json({ status: "success", message: "GPS location retrieved successfully", response: gps });
    } catch {
        return res.status(500).json({ status: "error", message: "Failed to retrieve GPS location", response: null });
    }
});

// PUT /api/faults/:fault_id/gps_location
app.put("/api/faults/:fault_id/gps_location", async (req: Request, res: Response) => {
    const id = parseInt(req.params.fault_id as string);

    if (isNaN(id))
        return res.status(400).json({ status: "error", message: "fault_id must be a number", response: null });

    try {
        const gps = await mockGpsRepository.findByFaultId(id);

        if (!gps)
            return res.status(404).json({ status: "error", message: "GPS location not found for this fault", response: null });

        const updated = await mockGpsRepository.update(id, req.body);
        return res.status(200).json({ status: "success", message: "GPS location updated successfully", response: updated });
    } catch {
        return res.status(500).json({ status: "error", message: "Failed to update GPS location", response: null });
    }
});

// DELETE /api/faults/:fault_id/gps_location
app.delete("/api/faults/:fault_id/gps_location", async (req: Request, res: Response) => {
    const id = parseInt(req.params.fault_id as string);

    if (isNaN(id))
        return res.status(400).json({ status: "error", message: "fault_id must be a number", response: null });

    try {
        const gps = await mockGpsRepository.findByFaultId(id);

        if (!gps)
            return res.status(404).json({ status: "error", message: "GPS location not found for this fault", response: null });

        await mockGpsRepository.delete(id);
        return res.status(200).json({ status: "success", message: "GPS location deleted successfully", response: null });
    } catch {
        return res.status(500).json({ status: "error", message: "Failed to delete GPS location", response: null });
    }
});

// --- Image Routes ------------------------------------------------------------

// POST /api/faults/:fault_id/fault_images
app.post("/api/faults/:fault_id/fault_images", async (req: Request, res: Response) => {
    const id = parseInt(req.params.fault_id as string);
    const { image_type } = req.body;

    if (isNaN(id))
        return res.status(400).json({ status: "error", message: "fault_id must be a number", response: null });

    if (!image_type)
        return res.status(400).json({ status: "error", message: "image_type is required", response: null });

    if (!VALID_IMAGE_TYPES.includes(image_type))
        return res.status(400).json({ status: "error", message: "Only JPG and PNG files are allowed", response: null });

    try {
        const image = await mockImageRepository.upload({ fault_id: id, ...req.body });

        if (!image)
            return res.status(404).json({ status: "error", message: "Fault not found", response: null });

        return res.status(201).json({ status: "success", message: "Image uploaded successfully", response: image });
    } catch {
        return res.status(500).json({ status: "error", message: "Failed to upload image", response: null });
    }
});

// GET /api/faults/:fault_id/fault_images
app.get("/api/faults/:fault_id/fault_images", async (req: Request, res: Response) => {
    const id = parseInt(req.params.fault_id as string);
    const { image_type } = req.query;

    if (isNaN(id))
        return res.status(400).json({ status: "error", message: "fault_id must be a number", response: null });

    if (image_type && !VALID_IMAGE_TYPES.includes(image_type as string))
        return res.status(400).json({ status: "error", message: "Invalid image_type filter", response: null });

    try {
        const images = await mockImageRepository.findAllByFaultId(id);

        if (!images)
            return res.status(404).json({ status: "error", message: "Fault not found", response: null });

        const filtered = image_type
            ? images.filter((img: any) => img.image_type === image_type)
            : images;

        return res.status(200).json({ status: "success", message: "Images retrieved successfully", response: filtered });
    } catch {
        return res.status(500).json({ status: "error", message: "Failed to retrieve images", response: null });
    }
});

// GET /api/fault_images/:image_id
app.get("/api/fault_images/:image_id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.image_id as string);

    if (isNaN(id))
        return res.status(400).json({ status: "error", message: "image_id must be a number", response: null });

    try {
        const image = await mockImageRepository.findById(id);

        if (!image)
            return res.status(404).json({ status: "error", message: "Image not found", response: null });

        return res.status(200).json({ status: "success", message: "Image retrieved successfully", response: image });
    } catch {
        return res.status(500).json({ status: "error", message: "Failed to retrieve image", response: null });
    }
});

// DELETE /api/fault_images/:image_id
app.delete("/api/fault_images/:image_id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.image_id as string);

    if (isNaN(id))
        return res.status(400).json({ status: "error", message: "image_id must be a number", response: null });

    try {
        const image = await mockImageRepository.findById(id);

        if (!image)
            return res.status(404).json({ status: "error", message: "Image not found", response: null });

        await mockImageRepository.delete(id);
        return res.status(200).json({ status: "success", message: "Image deleted successfully", response: null });
    } catch {
        return res.status(500).json({ status: "error", message: "Failed to delete image", response: null });
    }
});

// =============================================================================
// Tests
// =============================================================================

const CAT_BASE = "/api/services/fault_categories";

beforeEach(() => resetAllMocks());

// -----------------------------------------------------------------------------
// POST /api/services/fault_categories
// -----------------------------------------------------------------------------

describe("POST /api/services/fault_categories — Create Category", () => {

    it("should return 201 with a complete category shape on a valid request", async () => {
        const res = await request(app)
            .post(CAT_BASE)
            .send({ parent_category: "Water", subcategory_name: "Burst Pipe", default_priority: "HIGH" })
            .expect(201);

        expect(res.body.response.active_status).toBe(true);
        expect(res.body.response.parent_category).toBeDefined();
        expect(res.body.response.subcategory_name).toBeDefined();
        expect(mockCategoryRepository.create).toHaveBeenCalledTimes(1);
    });

    it("should return 400 if parent_category is missing", async () => {
        const res = await request(app)
            .post(CAT_BASE)
            .send({ subcategory_name: "Burst Pipe" })
            .expect(400);

        expect(res.body.response).toBe("parent_category is required");
    });

    it("should return 400 if subcategory_name is missing", async () => {
        const res = await request(app)
            .post(CAT_BASE)
            .send({ parent_category: "Water" })
            .expect(400);

        expect(res.body.response).toBe("subcategory_name is required");
    });

    it("should return 400 for an invalid parent_category value", async () => {
        const res = await request(app)
            .post(CAT_BASE)
            .send({ parent_category: "Gas", subcategory_name: "Leak" })
            .expect(400);

        expect(res.body.response).toBe("Invalid parent_category value");
    });

    it("should return 400 for an invalid default_priority value", async () => {
        const res = await request(app)
            .post(CAT_BASE)
            .send({ parent_category: "Water", subcategory_name: "Burst Pipe", default_priority: "INVALID" })
            .expect(400);

        expect(res.body.response).toBe("Invalid default_priority value");
    });

    it("should return 500 if the repository throws", async () => {
        mockCategoryRepository.create.mockRejectedValueOnce(new Error("DB error"));

        const res = await request(app)
            .post(CAT_BASE)
            .send({ parent_category: "Water", subcategory_name: "Burst Pipe" })
            .expect(500);

        expect(res.body.response).toBe("Failed to create category");
    });
});

// -----------------------------------------------------------------------------
// GET /api/services/fault_categories
// -----------------------------------------------------------------------------

describe("GET /api/services/fault_categories — Get All Categories", () => {

    it("should return 200 with an array of active categories", async () => {
        const res = await request(app).get(CAT_BASE).expect(200);

        expect(Array.isArray(res.body.response)).toBe(true);
        expect(res.body.response.length).toBeGreaterThan(0);
        res.body.response.forEach((cat: any) => expect(cat.active_status).toBe(true));
        expect(mockCategoryRepository.findAll).toHaveBeenCalledTimes(1);
    });

    it("should return 500 if the repository throws", async () => {
        mockCategoryRepository.findAll.mockRejectedValueOnce(new Error("DB error"));

        const res = await request(app).get(CAT_BASE).expect(500);
        expect(res.body.response).toBe("Failed to fetch categories");
    });
});

// -----------------------------------------------------------------------------
// GET /api/services/fault_categories/:parent/:sub
// -----------------------------------------------------------------------------

describe("GET /api/services/fault_categories/:parent/:sub — Get Single Category", () => {

    it("should return 200 with the full category shape", async () => {
        const res = await request(app).get(`${CAT_BASE}/Water/Burst%20Pipe`).expect(200);

        expect(res.body.response.parent_category).toBeDefined();
        expect(res.body.response.subcategory_name).toBeDefined();
        expect(res.body.response.default_priority).toBeDefined();
        expect(res.body.response.department_assigned).toBeDefined();
        expect(res.body.response.requires_field_work).toBeDefined();
        expect(res.body.response.active_status).toBeDefined();
        expect(mockCategoryRepository.findByKey).toHaveBeenCalledTimes(1);
    });

    it("should return 404 when the repository returns null", async () => {
        mockCategoryRepository.findByKey.mockResolvedValueOnce(null);

        const res = await request(app).get(`${CAT_BASE}/Water/DoesNotExist`).expect(404);
        expect(res.body.response).toContain("not found");
    });

    it("should return 500 if the repository throws", async () => {
        mockCategoryRepository.findByKey.mockRejectedValueOnce(new Error("DB error"));

        const res = await request(app).get(`${CAT_BASE}/Water/Burst%20Pipe`).expect(500);
        expect(res.body.response).toBe("Failed to retrieve category");
    });
});

// -----------------------------------------------------------------------------
// PUT /api/services/fault_categories/:parent/:sub
// -----------------------------------------------------------------------------

describe("PUT /api/services/fault_categories/:parent/:sub — Update Category", () => {

    it("should return 200 with the updated category", async () => {
        const res = await request(app)
            .put(`${CAT_BASE}/Water/Burst%20Pipe`)
            .send({ default_priority: "CRITICAL" })
            .expect(200);

        expect(res.body.response).toBeDefined();
        expect(mockCategoryRepository.update).toHaveBeenCalledTimes(1);
    });

    it("should return 400 when attempting to modify the composite key", async () => {
        const res = await request(app)
            .put(`${CAT_BASE}/Water/Burst%20Pipe`)
            .send({ parent_category: "Gas", subcategory_name: "Leak" })
            .expect(400);

        expect(res.body.response).toContain("composite key");
    });

    it("should return 400 for an invalid default_priority value", async () => {
        const res = await request(app)
            .put(`${CAT_BASE}/Water/Burst%20Pipe`)
            .send({ default_priority: "INVALID" })
            .expect(400);

        expect(res.body.response).toBe("Invalid default_priority value");
    });

    it("should return 404 when the repository returns null", async () => {
        mockCategoryRepository.findByKey.mockResolvedValueOnce(null);

        const res = await request(app)
            .put(`${CAT_BASE}/Water/DoesNotExist`)
            .send({ default_priority: "LOW" })
            .expect(404);

        expect(res.body.response).toContain("not found");
    });

    it("should return 500 if the repository throws", async () => {
        mockCategoryRepository.update.mockRejectedValueOnce(new Error("DB error"));

        const res = await request(app)
            .put(`${CAT_BASE}/Water/Burst%20Pipe`)
            .send({ default_priority: "LOW" })
            .expect(500);

        expect(res.body.response).toBe("Failed to update category");
    });
});

// -----------------------------------------------------------------------------
// DELETE /api/services/fault_categories/:parent/:sub
// -----------------------------------------------------------------------------

describe("DELETE /api/services/fault_categories/:parent/:sub — Deactivate Category", () => {

    it("should return 200 and set active_status to false", async () => {
        const res = await request(app).delete(`${CAT_BASE}/Water/Burst%20Pipe`).expect(200);

        expect(res.body.response.active_status).toBe(false);
        expect(mockCategoryRepository.deactivate).toHaveBeenCalledTimes(1);
    });

    it("should return 404 when the repository returns null", async () => {
        mockCategoryRepository.findByKey.mockResolvedValueOnce(null);

        const res = await request(app).delete(`${CAT_BASE}/Water/DoesNotExist`).expect(404);
        expect(res.body.response).toBe("Category not found");
    });

    it("should return 500 if the repository throws", async () => {
        mockCategoryRepository.deactivate.mockRejectedValueOnce(new Error("DB error"));

        const res = await request(app).delete(`${CAT_BASE}/Water/Burst%20Pipe`).expect(500);
        expect(res.body.response).toBe("Failed to deactivate category");
    });
});

// -----------------------------------------------------------------------------
// POST /api/faults/:fault_id/gps_location
// -----------------------------------------------------------------------------

describe("POST /api/faults/:fault_id/gps_location — Tag GPS to Fault", () => {

    it("should return 201 with the created GPS record", async () => {
        mockGpsRepository.findByFaultId.mockResolvedValueOnce(null); // no existing GPS

        const res = await request(app)
            .post("/api/faults/5/gps_location")
            .send({ latitude: -26.2041, longitude: 28.0473 })
            .expect(201);

        expect(res.body.status).toBe("success");
        expect(res.body.response.latitude).toBeDefined();
        expect(res.body.response.longitude).toBeDefined();
        expect(res.body.response.captured_at).toBeDefined();
        expect(mockGpsRepository.create).toHaveBeenCalledTimes(1);
    });

    it("should return 409 if GPS already exists for the fault", async () => {
        // findByFaultId returns a record by default — GPS already exists
        const res = await request(app)
            .post("/api/faults/5/gps_location")
            .send({ latitude: -26.2041, longitude: 28.0473 })
            .expect(409);

        expect(res.body.message).toContain("already exists");
    });

    it("should return 400 if latitude is missing", async () => {
        const res = await request(app)
            .post("/api/faults/5/gps_location")
            .send({ longitude: 28.0473 })
            .expect(400);

        expect(res.body.message).toBe("latitude is required");
    });

    it("should return 400 if longitude is missing", async () => {
        const res = await request(app)
            .post("/api/faults/5/gps_location")
            .send({ latitude: -26.2041 })
            .expect(400);

        expect(res.body.message).toBe("longitude is required");
    });

    it("should return 400 if fault_id is not a number", async () => {
        const res = await request(app)
            .post("/api/faults/not-a-number/gps_location")
            .send({ latitude: -26.2041, longitude: 28.0473 })
            .expect(400);

        expect(res.body.message).toBe("fault_id must be a number");
    });

    it("should return 500 if the repository throws", async () => {
        mockGpsRepository.findByFaultId.mockResolvedValueOnce(null);
        mockGpsRepository.create.mockRejectedValueOnce(new Error("DB error"));

        const res = await request(app)
            .post("/api/faults/5/gps_location")
            .send({ latitude: -26.2041, longitude: 28.0473 })
            .expect(500);

        expect(res.body.message).toBe("Failed to add GPS location");
    });
});

// -----------------------------------------------------------------------------
// GET /api/faults/:fault_id/gps_location
// -----------------------------------------------------------------------------

describe("GET /api/faults/:fault_id/gps_location — Retrieve GPS", () => {

    it("should return 200 with the GPS record", async () => {
        const res = await request(app).get("/api/faults/5/gps_location").expect(200);

        expect(res.body.status).toBe("success");
        expect(res.body.response.latitude).toBeDefined();
        expect(res.body.response.longitude).toBeDefined();
        expect(res.body.response.captured_at).toBeDefined();
        expect(mockGpsRepository.findByFaultId).toHaveBeenCalledWith(5);
    });

    it("should return 404 when the repository returns null", async () => {
        mockGpsRepository.findByFaultId.mockResolvedValueOnce(null);

        const res = await request(app).get("/api/faults/9999/gps_location").expect(404);
        expect(res.body.status).toBe("error");
    });

    it("should return 500 if the repository throws", async () => {
        mockGpsRepository.findByFaultId.mockRejectedValueOnce(new Error("DB error"));

        const res = await request(app).get("/api/faults/5/gps_location").expect(500);
        expect(res.body.message).toBe("Failed to retrieve GPS location");
    });
});

// -----------------------------------------------------------------------------
// PUT /api/faults/:fault_id/gps_location
// -----------------------------------------------------------------------------

describe("PUT /api/faults/:fault_id/gps_location — Update GPS", () => {

    it("should return 200 with the updated GPS record", async () => {
        const res = await request(app)
            .put("/api/faults/5/gps_location")
            .send({ latitude: -26.2050, longitude: 28.0465 })
            .expect(200);

        expect(res.body.status).toBe("success");
        expect(res.body.response.updated_at).toBeDefined();
        expect(mockGpsRepository.update).toHaveBeenCalledTimes(1);
    });

    it("should return 404 when the repository returns null", async () => {
        mockGpsRepository.findByFaultId.mockResolvedValueOnce(null);

        const res = await request(app)
            .put("/api/faults/9999/gps_location")
            .send({ latitude: -26.2050, longitude: 28.0465 })
            .expect(404);

        expect(res.body.status).toBe("error");
    });

    it("should return 500 if the repository throws", async () => {
        mockGpsRepository.update.mockRejectedValueOnce(new Error("DB error"));

        const res = await request(app)
            .put("/api/faults/5/gps_location")
            .send({ latitude: -26.2050, longitude: 28.0465 })
            .expect(500);

        expect(res.body.message).toBe("Failed to update GPS location");
    });
});

// -----------------------------------------------------------------------------
// DELETE /api/faults/:fault_id/gps_location
// -----------------------------------------------------------------------------

describe("DELETE /api/faults/:fault_id/gps_location — Delete GPS", () => {

    it("should return 200 with null response on success", async () => {
        const res = await request(app).delete("/api/faults/5/gps_location").expect(200);

        expect(res.body.status).toBe("success");
        expect(res.body.response).toBeNull();
        expect(mockGpsRepository.delete).toHaveBeenCalledWith(5);
    });

    it("should return 404 when the repository returns null", async () => {
        mockGpsRepository.findByFaultId.mockResolvedValueOnce(null);

        const res = await request(app).delete("/api/faults/9999/gps_location").expect(404);
        expect(res.body.status).toBe("error");
    });

    it("should return 500 if the repository throws", async () => {
        mockGpsRepository.delete.mockRejectedValueOnce(new Error("DB error"));

        const res = await request(app).delete("/api/faults/5/gps_location").expect(500);
        expect(res.body.message).toBe("Failed to delete GPS location");
    });
});

// -----------------------------------------------------------------------------
// POST /api/faults/:fault_id/fault_images
// -----------------------------------------------------------------------------

describe("POST /api/faults/:fault_id/fault_images — Upload Image", () => {

    it("should return 201 with the complete image record", async () => {
        const res = await request(app)
            .post("/api/faults/5/fault_images")
            .send({ image_type: "initial_report", uploaded_by: 3 })
            .expect(201);

        expect(res.body.status).toBe("success");
        expect(res.body.response.image_id).toBeDefined();
        expect(res.body.response.image_url).toMatch(/^https?:\/\//);
        expect(res.body.response.uploaded_at).toBeDefined();
        expect(mockImageRepository.upload).toHaveBeenCalledTimes(1);
    });

    it("should return 400 if image_type is missing", async () => {
        const res = await request(app)
            .post("/api/faults/5/fault_images")
            .send({ uploaded_by: 3 })
            .expect(400);

        expect(res.body.message).toBe("image_type is required");
    });

    it("should return 400 for an invalid image_type value", async () => {
        const res = await request(app)
            .post("/api/faults/5/fault_images")
            .send({ image_type: "invalid_type", uploaded_by: 3 })
            .expect(400);

        expect(res.body.status).toBe("error");
    });

    it("should return 400 if fault_id is not a number", async () => {
        const res = await request(app)
            .post("/api/faults/not-a-number/fault_images")
            .send({ image_type: "initial_report" })
            .expect(400);

        expect(res.body.message).toBe("fault_id must be a number");
    });

    it("should return 500 if the repository throws", async () => {
        mockImageRepository.upload.mockRejectedValueOnce(new Error("DB error"));

        const res = await request(app)
            .post("/api/faults/5/fault_images")
            .send({ image_type: "initial_report", uploaded_by: 3 })
            .expect(500);

        expect(res.body.message).toBe("Failed to upload image");
    });
});

// -----------------------------------------------------------------------------
// GET /api/faults/:fault_id/fault_images
// -----------------------------------------------------------------------------

describe("GET /api/faults/:fault_id/fault_images — Get All Images", () => {

    it("should return 200 with an array of images", async () => {
        const res = await request(app).get("/api/faults/5/fault_images").expect(200);

        expect(res.body.status).toBe("success");
        expect(Array.isArray(res.body.response)).toBe(true);
        expect(mockImageRepository.findAllByFaultId).toHaveBeenCalledWith(5);
    });

    it("should filter results when image_type query param is provided", async () => {
        const res = await request(app)
            .get("/api/faults/5/fault_images?image_type=initial_report")
            .expect(200);

        res.body.response.forEach((img: any) => {
            expect(img.image_type).toBe("initial_report");
        });
    });

    it("should return 400 for an invalid image_type filter", async () => {
        const res = await request(app)
            .get("/api/faults/5/fault_images?image_type=invalid_type")
            .expect(400);

        expect(res.body.message).toBe("Invalid image_type filter");
    });

    it("should return 500 if the repository throws", async () => {
        mockImageRepository.findAllByFaultId.mockRejectedValueOnce(new Error("DB error"));

        const res = await request(app).get("/api/faults/5/fault_images").expect(500);
        expect(res.body.message).toBe("Failed to retrieve images");
    });
});

// -----------------------------------------------------------------------------
// GET /api/fault_images/:image_id
// -----------------------------------------------------------------------------

describe("GET /api/fault_images/:image_id — Get Single Image", () => {

    it("should return 200 with the image record", async () => {
        const res = await request(app).get("/api/fault_images/12").expect(200);

        expect(res.body.status).toBe("success");
        expect(res.body.response.image_id).toBeDefined();
        expect(res.body.response.image_url).toBeDefined();
        expect(mockImageRepository.findById).toHaveBeenCalledWith(12);
    });

    it("should return 404 when the repository returns null", async () => {
        mockImageRepository.findById.mockResolvedValueOnce(null);

        const res = await request(app).get("/api/fault_images/9999").expect(404);
        expect(res.body.message).toBe("Image not found");
    });

    it("should return 500 if the repository throws", async () => {
        mockImageRepository.findById.mockRejectedValueOnce(new Error("DB error"));

        const res = await request(app).get("/api/fault_images/12").expect(500);
        expect(res.body.message).toBe("Failed to retrieve image");
    });
});

// -----------------------------------------------------------------------------
// DELETE /api/fault_images/:image_id
// -----------------------------------------------------------------------------

describe("DELETE /api/fault_images/:image_id — Delete Image", () => {

    it("should return 200 with null response on success", async () => {
        const res = await request(app).delete("/api/fault_images/12").expect(200);

        expect(res.body.status).toBe("success");
        expect(res.body.response).toBeNull();
        expect(mockImageRepository.delete).toHaveBeenCalledWith(12);
    });

    it("should return 404 when the repository returns null", async () => {
        mockImageRepository.findById.mockResolvedValueOnce(null);

        const res = await request(app).delete("/api/fault_images/9999").expect(404);
        expect(res.body.status).toBe("error");
    });

    it("should return 500 if the repository throws", async () => {
        mockImageRepository.delete.mockRejectedValueOnce(new Error("DB error"));

        const res = await request(app).delete("/api/fault_images/12").expect(500);
        expect(res.body.message).toBe("Failed to delete image");
    });
});

export { };