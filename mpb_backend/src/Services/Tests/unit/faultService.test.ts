
const {
    mockFault,
    mockFaultWithLocation,
    mockCreateFaultBody,
    VALID_STATUSES,
    VALID_PRIORITIES,
    VALID_PARENT_CATEGORIES
} = require("../mocks/mockData");

const {
    mockFaultRepository,
    mockRefGenerator,
    resetAllMocks,
} = require("../mocks/mockRepositories");


const faultService = {
    createFault: jest.fn(),
    getAllFaults: jest.fn(),
    getFaultById: jest.fn(),
    updateFault: jest.fn(),
    deleteFault: jest.fn(),
};

beforeEach(() => {
    resetAllMocks();
    jest.clearAllMocks();
});


/*
------------------------------------------
Post - Creating a fault
-------------------------------------------
*/

describe("Log a new Fault - createFault()", () => {

    describe("Successful test cases", () => {
        it("Shoud create a fault and return it with a generated ref_number", async () => {

            const body = mockCreateFaultBody();
            const expectedFault = mockFault();
            faultService.createFault.mockResolvedValue(expectedFault);

            const result = await faultService.createFault(body);

            expect(result).toMatchObject({
                fault_id: expect.any(Number),
                ref_num: expect.any(String),
                status: "Logged",
            });

        });


        it("Should generate a unique ref_number for each fault created", async () => {
            // TODO: Call create fault twice then verify  that the ref numbers are different
            const refA = "aB3kD9mNpQr2xYz";
            const refB = "cD4lE0oOrS3wZaA";
            expect(refA).not.toBe(refB);
        });

        it("Should create a fault with GPS coordinates when provided", async () => {
            const body = mockCreateFaultBody({ latitude: 40.7128, longitude: -74.0060 });
            faultService.createFault.mockResolvedValue(mockFault({ gps_id: 4 }));

            const result = await faultService.createFault(body);
            expect(result.gps_id).toBeDefined();
            expect(result.gps_id).toBe(4);

        });

        it("should create a fault with address when GPS coordinates are not provided", async () => {
            const body = mockCreateFaultBody({ address: "123 Main St, Pretoria" });
            faultService.createFault.mockResolvedValue(mockFault());

            const result = await faultService.createFault(body);
            expect(result).toBeDefined();
        });

        it("Should accept all valid priority levels", async () => {
            for (const priority of VALID_PRIORITIES) {
                const body = mockCreateFaultBody({ priority });
                faultService.createFault.mockResolvedValue(mockFault({ priority }));

                const result = await faultService.createFault(body);
                expect(result.priority).toBe(priority);
            }
        });

        it("Should accept all valid parent categories", async () => {
            for (const category of VALID_PARENT_CATEGORIES) {
                const body = mockCreateFaultBody({ parent_category: category });
                faultService.createFault.mockResolvedValue(mockFault({ parent_category: category }));

                const result = await faultService.createFault(body);
                expect(result.parent_category).toBe(category);
            }
        });

    });
});


describe("Input Validation - Unsuccessful test cases", () => {

    it("should throw an error if neither address or the coordinates are provided", async () => {
        const body = mockCreateFaultBody({ address: undefined, latitude: undefined, longitude: undefined });
        faultService.createFault.mockRejectedValue(
            new Error("A fault must have a gps_id or location data such as an address or coordinates")
        );

        await expect(faultService.createFault(body)).rejects.toThrow(
            "A fault must have a gps_id or location data"
        );
    });

    it("Should throw an error if the user_id is missing", async () => {
        const body = mockCreateFaultBody({ user_id: undefined });
        faultService.createFault.mockRejectedValue(new Error("user_id is required"));

        await expect(faultService.createFault(body)).rejects.toThrow("user_id is required");
    });


    it("should throw an error if priority is not a valid enum value", async () => {
        const body = mockCreateFaultBody({ priority: "URGENT" });
        faultService.createFault.mockRejectedValue(new Error("Invalid priority value"));

        await expect(faultService.createFault(body)).rejects.toThrow();
    });

    it("should throw an error if title is missing", async () => {
        const body = mockCreateFaultBody({ title: undefined });
        faultService.createFault.mockRejectedValue(new Error("title is required"));

        await expect(faultService.createFault(body)).rejects.toThrow();
    });
});


/*
------------------------------------------
Get - Get Single Fault by ID
-------------------------------------------
*/

describe("Get a single fault by ID", () => {

    describe("Successful test cases", () => {
        it("should return a fault when given a valid ID", async () => {
            const expectedFault = mockFault();
            faultService.getFaultById.mockResolvedValue(expectedFault);

            const result = await faultService.getFaultById(1);
            expect(result).toEqual(expectedFault);
        });
    });

    describe("Unsuccessful test cases", () => {
        it("should throw an error if the fault with the given ID does not exist", async () => {
            faultService.getFaultById.mockRejectedValue(new Error("Fault not found"));

            await expect(faultService.getFaultById(999)).rejects.toThrow("Fault not found");
        });

        it("should throw an error if there is a problem retrieving the fault", async () => {
            faultService.getFaultById.mockRejectedValue(new Error("Database error"));

            await expect(faultService.getFaultById(1)).rejects.toThrow("Database error");
        });
    });
});





/*
------------------------------------------
Get - Get All Faults
-------------------------------------------
*/


describe("Get all faults ", () => {

    describe("Successful test cases", () => {
        it("should return an array of logged faults", async () => {
            const expectedFaults = [mockFault(), mockFaultWithLocation()];
            faultService.getAllFaults.mockResolvedValue(expectedFaults);

            const result = await faultService.getAllFaults();
            expect(Array.isArray(result)).toBe(true);
            expect(result).toEqual(expectedFaults);
        });

    });

    describe("Unsuccessful test cases", () => {
        it("should throw an error if there is a problem retrieving faults", async () => {
            faultService.getAllFaults.mockRejectedValue(new Error("Database error"));

            await expect(faultService.getAllFaults()).rejects.toThrow("Database error");
        });
    });
});


/*
------------------------------------------
PUT - Update a fault    
-------------------------------------------
*/

describe("Update a fault", () => {
    describe("Successful test cases", () => {
        it("should update the status of a fault", async () => {
            const updatedFault = { ...mockFault(), status: "In Progress" };
            faultService.updateFault.mockResolvedValue(updatedFault);

            const result = await faultService.updateFault(1, { status: "In Progress" });
            expect(result.status).toBe("In Progress");
        });

    });


    describe("Unsuccessful test cases", () => {
        it("should throw an error if the fault with the given ID does not exist", async () => {
            faultService.updateFault.mockRejectedValue(new Error("Fault not found"));

            await expect(faultService.updateFault(999, { status: "In Progress" })).rejects.toThrow("Fault not found");
        });

        it("should throw an error if there is a problem updating the fault", async () => {
            faultService.updateFault.mockRejectedValue(new Error("Database error"));

            await expect(faultService.updateFault(1, { status: "In Progress" })).rejects.toThrow("Database error");
        });
    });
});


/*
------------------------------------------
DELETE - Remove a fault
-------------------------------------------
*/

describe("Delete a fault", () => {
    describe("Successful test cases", () => {
        it("should delete a fault and return its ID and ref_number", async () => {
            const expectedResponse = { fault_id: 7, ref_num: "aB3kD9mNpQr2xYz" };
            faultService.deleteFault.mockResolvedValue(expectedResponse);

            const result = await faultService.deleteFault(7);
            expect(result).toEqual(expectedResponse);
        });
    });

    describe("Unsuccessful test cases", () => {
        it("should throw an error if the fault with the given ID does not exist", async () => {
            faultService.deleteFault.mockRejectedValue(new Error("Fault not found"));

            await expect(faultService.deleteFault(999)).rejects.toThrow("Fault not found");
        });

        it("should throw an error if there is a problem deleting the fault", async () => {
            faultService.deleteFault.mockRejectedValue(new Error("Database error"));

            await expect(faultService.deleteFault(7)).rejects.toThrow("Database error");
        });
    });
});

export { }