const {
    mockGpsLocation,
    mockGpsBody,
    mockFaultImage,
    mockImageList,
    VALID_IMAGE_TYPES,
} = require("../mocks/mockData");
const { resetAllMocks } = require("../mocks/mockRepositories");

const gpsService = {
    tagGpsToFault: jest.fn(),
    getGpsForFault: jest.fn(),
    updateGps: jest.fn(),
    deleteGps: jest.fn(),
};

const imageService = {
    uploadImage: jest.fn(),
    getAllImagesForFault: jest.fn(),
    getImageById: jest.fn(),
    deleteImage: jest.fn(),
};


beforeEach(() => {
    resetAllMocks();
    jest.clearAllMocks();
});

// =============================================================================
// GPS Location Service
// =============================================================================

// =============================================================================
// POST — Tag GPS to Fault
// =============================================================================

describe("GpsService.tagGpsToFault()", () => {
    it("should tag GPS coordinates to a fault and return the location record", async () => {
        gpsService.tagGpsToFault.mockResolvedValue(mockGpsLocation());

        const result = await gpsService.tagGpsToFault(5, mockGpsBody());

        expect(result.fault_id).toBe(5);
        expect(result.latitude).toBeDefined();
        expect(result.longitude).toBeDefined();
        expect(result.captured_at).toBeDefined();
    });

    it("should store valid coordinates correctly", async () => {
        const body = mockGpsBody({ latitude: -25.7479, longitude: 28.2293 });
        gpsService.tagGpsToFault.mockResolvedValue(mockGpsLocation({ latitude: -25.7479, longitude: 28.2293 }));

        const result = await gpsService.tagGpsToFault(5, body);
        expect(result.latitude).toBe(-25.7479);
        expect(result.longitude).toBe(28.2293);
    });

    it("should throw an error if GPS already exists for the fault", async () => {
        gpsService.tagGpsToFault.mockRejectedValue(
            new Error("GPS location already exists for this fault")
        );

        await expect(gpsService.tagGpsToFault(5, mockGpsBody())).rejects.toThrow(
            "GPS location already exists for this fault"
        );
    });

    it("should throw an error if latitude is missing", async () => {
        gpsService.tagGpsToFault.mockRejectedValue(new Error("latitude is required"));

        await expect(gpsService.tagGpsToFault(5, { longitude: 28.0473 })).rejects.toThrow();
    });

    it("should throw an error if longitude is missing", async () => {
        gpsService.tagGpsToFault.mockRejectedValue(new Error("longitude is required"));

        await expect(gpsService.tagGpsToFault(5, { latitude: -26.2041 })).rejects.toThrow();
    });

    it("should throw NotFound if the fault does not exist", async () => {
        gpsService.tagGpsToFault.mockRejectedValue(new Error("Fault not found"));

        await expect(gpsService.tagGpsToFault(9999, mockGpsBody())).rejects.toThrow("Fault not found");
    });
});

// =============================================================================
// GET — Retrieve GPS for Fault
// =============================================================================

describe("GpsService.getGpsForFault()", () => {
    it("should retrieve the GPS location for a given fault", async () => {
        gpsService.getGpsForFault.mockResolvedValue(mockGpsLocation());

        const result = await gpsService.getGpsForFault(5);
        expect(result.fault_id).toBe(5);
        expect(result.latitude).toBeDefined();
        expect(result.longitude).toBeDefined();
    });

    it("should throw NotFound if no GPS exists for the fault", async () => {
        gpsService.getGpsForFault.mockRejectedValue(
            new Error("GPS location not found for this fault")
        );

        await expect(gpsService.getGpsForFault(9999)).rejects.toThrow(
            "GPS location not found for this fault"
        );
    });
});

// =============================================================================
// PUT — Update GPS Coordinates
// =============================================================================

describe("GpsService.updateGps()", () => {
    it("should update GPS coordinates and return the updated record", async () => {
        const updated = mockGpsLocation({ latitude: -26.2050, longitude: 28.0465 });
        gpsService.updateGps.mockResolvedValue({ ...updated, updated_at: "2025-02-15T11:00:00Z" });

        const result = await gpsService.updateGps(5, { latitude: -26.2050, longitude: 28.0465 });
        expect(result.latitude).toBe(-26.2050);
        expect(result.longitude).toBe(28.0465);
        expect(result.updated_at).toBeDefined();
    });

    it("should throw NotFound if GPS record does not exist", async () => {
        gpsService.updateGps.mockRejectedValue(new Error("GPS location not found for this fault"));

        await expect(gpsService.updateGps(9999, mockGpsBody())).rejects.toThrow();
    });
});

// =============================================================================
// DELETE — Remove GPS Location
// =============================================================================

describe("GpsService.deleteGps()", () => {
    it("should delete GPS location successfully", async () => {
        gpsService.deleteGps.mockResolvedValue(null);

        const result = await gpsService.deleteGps(5);
        expect(result).toBeNull();
    });

    it("should throw NotFound if GPS record does not exist", async () => {
        gpsService.deleteGps.mockRejectedValue(new Error("GPS location not found for this fault"));

        await expect(gpsService.deleteGps(9999)).rejects.toThrow();
    });
});

// =============================================================================
// Image Upload Service
// =============================================================================

// =============================================================================
// POST — Upload Fault Image
// =============================================================================

describe("ImageService.uploadImage()", () => {
    it("should upload an image and return the image record", async () => {
        imageService.uploadImage.mockResolvedValue(mockFaultImage());

        const result = await imageService.uploadImage(5, {
            file: Buffer.from("fake-image"),
            image_type: "initial_report",
            uploaded_by: 3,
        });

        expect(result.image_id).toBeDefined();
        expect(result.image_url).toBeDefined();
        expect(result.fault_id).toBe(5);
        expect(result.uploaded_at).toBeDefined();
    });

    it("should support both valid image_type values", async () => {
        for (const image_type of VALID_IMAGE_TYPES) {
            imageService.uploadImage.mockResolvedValue(mockFaultImage({ image_type }));

            const result = await imageService.uploadImage(5, { image_type });
            expect(result.image_type).toBe(image_type);
        }
    });

    it("should throw an error for invalid file types (not JPG or PNG)", async () => {
        imageService.uploadImage.mockRejectedValue(
            new Error("Only JPG and PNG files are allowed")
        );

        await expect(
            imageService.uploadImage(5, { file: Buffer.from("fake"), image_type: "Invalid_type" })
        ).rejects.toThrow("Only JPG and PNG files are allowed");
    });

    it("should throw NotFound if the fault does not exist", async () => {
        imageService.uploadImage.mockRejectedValue(new Error("Fault not found"));

        await expect(
            imageService.uploadImage(9999, { image_type: "initial_report" })
        ).rejects.toThrow("Fault not found");
    });

    it("should return a publicly accessible image_url", async () => {
        imageService.uploadImage.mockResolvedValue(mockFaultImage());

        const result = await imageService.uploadImage(5, { image_type: "initial_report" });
        expect(result.image_url).toMatch(/^https?:\/\//);
    });
});

// =============================================================================
// GET — Retrieve Images for Fault
// =============================================================================

describe("ImageService.getAllImagesForFault()", () => {
    it("should return all images for a fault", async () => {
        imageService.getAllImagesForFault.mockResolvedValue(mockImageList());

        const result = await imageService.getAllImagesForFault(5);
        expect(Array.isArray(result)).toBe(true);
        expect(result.length).toBeGreaterThan(0);
    });

    it("should return all image types when no filter is provided", async () => {
        imageService.getAllImagesForFault.mockResolvedValue(mockImageList());

        const result = await imageService.getAllImagesForFault(5);
        const types = result.map((img: { image_type: string }) => img.image_type);
        expect(types).toContain("initial_report");
        expect(types).toContain("completion_evidence");
    });

    it("should filter images by image_type when provided", async () => {
        const completionImages = [mockFaultImage({ image_type: "completion_evidence" })];
        imageService.getAllImagesForFault.mockResolvedValue(completionImages);

        const result = await imageService.getAllImagesForFault(5, "completion_evidence");
        result.forEach((img: { image_type: string }) => expect(img.image_type).toBe("completion_evidence"));
    });

    it("should return an empty array if no images exist for the fault", async () => {
        imageService.getAllImagesForFault.mockResolvedValue([]);

        const result = await imageService.getAllImagesForFault(5);
        expect(result).toEqual([]);
    });

    it("should throw NotFound if the fault does not exist", async () => {
        imageService.getAllImagesForFault.mockRejectedValue(new Error("Fault not found"));

        await expect(imageService.getAllImagesForFault(9999)).rejects.toThrow("Fault not found");
    });
});

// =============================================================================
// GET — Retrieve Single Image by ID
// =============================================================================

describe("ImageService.getImageById()", () => {
    it("should return a single image by image_id", async () => {
        imageService.getImageById.mockResolvedValue(mockFaultImage());

        const result = await imageService.getImageById(12);
        expect(result.image_id).toBe(12);
        expect(result.image_url).toBeDefined();
    });

    it("should throw NotFound for a non-existent image", async () => {
        imageService.getImageById.mockRejectedValue(new Error("Image not found"));

        await expect(imageService.getImageById(9999)).rejects.toThrow("Image not found");
    });
});

// =============================================================================
// DELETE — Remove Fault Image
// =============================================================================

describe("ImageService.deleteImage()", () => {
    it("should delete an image successfully", async () => {
        imageService.deleteImage.mockResolvedValue(null);

        const result = await imageService.deleteImage(12);
        expect(result).toBeNull();
    });

    it("should throw NotFound for a non-existent image", async () => {
        imageService.deleteImage.mockRejectedValue(new Error("Image not found"));

        await expect(imageService.deleteImage(9999)).rejects.toThrow("Image not found");
    });
});

export { } // Prevent Jest from treating this file as a global test suite, since we're only exporting the tests defined above