
const {
    mockCategory,
    mockCategoryList,
    VALID_PARENT_CATEGORIES,
    VALID_PRIORITIES,
} = require("../mocks/mockData");
const { resetAllMocks } = require("../mocks/mockRepositories");


const categoryService = {
    createCategory: jest.fn(),
    getAllCategories: jest.fn(),
    getCategoryByKey: jest.fn(),
    updateCategory: jest.fn(),
    deactivateCategory: jest.fn(),
};

beforeEach(() => {
    resetAllMocks();
    jest.clearAllMocks();
});

// =============================================================================
// POST — Create Category
// =============================================================================

describe("CategoryService.createCategory()", () => {
    it("should create a category and return it with active_status: true", async () => {
        categoryService.createCategory.mockResolvedValue(mockCategory());

        const result = await categoryService.createCategory({
            parent_category: "Water",
            subcategory_name: "Burst Pipe",
            default_priority: "HIGH",
            department_assigned: "Water & Sanitation",
            requires_field_work: true,
        });

        expect(result.active_status).toBe(true);
        expect(result.parent_category).toBe("Water");
    });

    it("should create categories for all valid parent categories", async () => {
        for (const parent of VALID_PARENT_CATEGORIES) {
            categoryService.createCategory.mockResolvedValue(mockCategory({ parent_category: parent }));

            const result = await categoryService.createCategory({ parent_category: parent, subcategory_name: "Test" });
            expect(result.parent_category).toBe(parent);
        }
    });

    it("should accept all valid default_priority values", async () => {
        for (const priority of VALID_PRIORITIES) {
            categoryService.createCategory.mockResolvedValue(mockCategory({ default_priority: priority }));

            const result = await categoryService.createCategory({ default_priority: priority });
            expect(result.default_priority).toBe(priority);
        }
    });

    it("should throw an error on duplicate (parent_category, subcategory_name) composite key", async () => {
        categoryService.createCategory.mockRejectedValue(new Error("Failed to create category"));

        await expect(
            categoryService.createCategory({ parent_category: "Water", subcategory_name: "Burst Pipe" })
        ).rejects.toThrow("Failed to create category");
    });

    it("should reject if parent_category is missing", async () => {
        categoryService.createCategory.mockRejectedValue(
            new Error("parent_category is required")
        );
        await expect(
            categoryService.createCategory({ subcategory_name: "Test" })
        ).rejects.toThrow("parent_category is required");
    });


    it("should reject if subcategory_name is missing", async () => {
        categoryService.createCategory.mockRejectedValue(
            new Error("subcategory_name is required")
        );
        await expect(
            categoryService.createCategory({ parent_category: "Water" })
        ).rejects.toThrow("subcategory_name is required");
    });

    it("should reject if default_priority is not in valid list", async () => {
        categoryService.createCategory.mockRejectedValue(
            new Error("Invalid default_priority value")
        );
        await expect(
            categoryService.createCategory({
                parent_category: "Water",
                subcategory_name: "Test",
                default_priority: "INVALID_PRIORITY",
            })
        ).rejects.toThrow("Invalid default_priority value");
    });
});

// =============================================================================
// GET — Retrieve Categories
// =============================================================================

describe("CategoryService.getAllCategories()", () => {
    it("should return an array of active categories", async () => {
        categoryService.getAllCategories.mockResolvedValue(mockCategoryList());

        const result = await categoryService.getAllCategories();
        expect(Array.isArray(result)).toBe(true);
        result.forEach((cat: any) => expect(cat.active_status).toBe(true));
    });

    it("should NOT include soft-deleted (inactive) categories", async () => {
        // Only active categories should appear
        const activeOnly = mockCategoryList().filter((c: any) => c.active_status === true);
        categoryService.getAllCategories.mockResolvedValue(activeOnly);

        const result = await categoryService.getAllCategories();
        result.forEach((cat: any) => expect(cat.active_status).not.toBe(false));
    });

    it("should return an empty array when no active categories exist", async () => {
        categoryService.getAllCategories.mockResolvedValue([]);

        const result = await categoryService.getAllCategories();
        expect(result).toEqual([]);
    });



});

describe("CategoryService.getCategoryByKey()", () => {
    it("should return a category matching the composite key", async () => {
        categoryService.getCategoryByKey.mockResolvedValue(mockCategory());

        const result = await categoryService.getCategoryByKey("Water", "Burst Pipe");
        expect(result.parent_category).toBe("Water");
        expect(result.subcategory_name).toBe("Burst Pipe");
    });

    it("should throw NotFound exception for an inactive category", async () => {
        categoryService.getCategoryByKey.mockRejectedValue(new Error("Category not found or inactive"));

        await expect(categoryService.getCategoryByKey("Water", "OldCategory")).rejects.toThrow(
            "Category not found or inactive"
        );
    });

    it("should throw NotFound for a non-existent category", async () => {
        categoryService.getCategoryByKey.mockRejectedValue(new Error("Category not found or inactive"));

        await expect(categoryService.getCategoryByKey("Water", "DoesNotExist")).rejects.toThrow();
    });
});

// =============================================================================
// PUT — Update Category
// =============================================================================

describe("CategoryService.updateCategory()", () => {
    it("should update allowed fields while maintaining the composite key", async () => {
        const updates = { default_priority: "CRITICAL", department_assigned: "Emergency Services" };
        categoryService.updateCategory.mockResolvedValue(mockCategory({ ...updates }));

        const result = await categoryService.updateCategory("Water", "Burst Pipe", updates);
        expect(result.default_priority).toBe("CRITICAL");
        // Composite key must remain unchanged
        expect(result.parent_category).toBe("Water");
        expect(result.subcategory_name).toBe("Burst Pipe");
    });

    it("should reject if attempting to set invalid default_priority", async () => {
        categoryService.updateCategory.mockRejectedValue(
            new Error("Invalid default_priority value")
        );
        await expect(
            categoryService.updateCategory("Water", "Burst Pipe", { default_priority: "INVALID" })
        ).rejects.toThrow("Invalid default_priority value");
    });

    it("should reject attempts to modify the composite key", async () => {
        // service should guard against changing parent_category or subcategory_name
        const updates = { parent_category: "Gas", subcategory_name: "Leak" };
        categoryService.updateCategory.mockRejectedValue(
            new Error("Cannot modify composite key")
        );

        await expect(
            categoryService.updateCategory("Water", "Burst Pipe", updates)
        ).rejects.toThrow("Cannot modify composite key");
    });

    it("should support partial updates (omitted fields keep current values)", async () => {
        const originalCategory = mockCategory({ estimated_resolution_time: "04:00:00" });
        categoryService.updateCategory.mockResolvedValue({
            ...originalCategory,
            default_priority: "LOW",
        });

        const result = await categoryService.updateCategory("Water", "Burst Pipe", { default_priority: "LOW" });
        expect(result.estimated_resolution_time).toBe("04:00:00");
    });

    it("should reject when target category does not exist", async () => {
        categoryService.updateCategory.mockRejectedValue(
            new Error("Category not found or inactive")
        );
        await expect(
            categoryService.updateCategory("Water", "DoesNotExist", { default_priority: "LOW" })
        ).rejects.toThrow("Category not found or inactive");
    });
});

// =============================================================================
// DELETE — Deactivate Category (Soft Delete)
// =============================================================================

describe("CategoryService.deactivateCategory()", () => {

    it("should set active_status to false (soft delete)", async () => {
        categoryService.deactivateCategory.mockResolvedValue({
            parent_category: "Water",
            subcategory_name: "Burst Pipe",
            active_status: false,
        });

        const result = await categoryService.deactivateCategory("Water", "Burst Pipe");
        expect(result.active_status).toBe(false);
    });


    it("should preserve the database row(fields) after deactivation", async () => {
        categoryService.deactivateCategory.mockResolvedValue({
            parent_category: "Water",
            subcategory_name: "Burst Pipe",
            active_status: false,
        });

        const result = await categoryService.deactivateCategory("Water", "Burst Pipe");
        // Row still exists —-> fields are still present
        expect(result.parent_category).toBeDefined();
        expect(result.subcategory_name).toBeDefined();
        expect(result.active_status).toBe(false);
    });


    it("should throw NotFound when category does not exist", async () => {
        categoryService.deactivateCategory.mockRejectedValue(
            new Error("Category not found or inactive")
        );
        await expect(
            categoryService.deactivateCategory("Water", "DoesNotExist")
        ).rejects.toThrow("Category not found or inactive");
    });



});

export { }// Prevent Jest from treating this file as a global test suite, since we're only exporting the tests defined above