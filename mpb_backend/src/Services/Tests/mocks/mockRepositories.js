/**
 * Mock Database / Repository Layer
 * 
 */

const {
    mockFault,
    mockFaultWithLocation,
    mockCategory,
    mockCategoryList,
    mockGpsLocation,
    mockFaultImage,
    mockImageList,
} = require("./mockData");

// Mock Fault Repository  ------------------

const mockFaultRepository = {
    create: jest.fn().mockResolvedValue(mockFault()),
    findAll: jest.fn().mockResolvedValue([mockFaultWithLocation()]),
    findById: jest.fn().mockResolvedValue(mockFaultWithLocation()),
    update: jest.fn().mockResolvedValue(mockFault()),
    delete: jest.fn().mockResolvedValue({ fault_id: 7, ref_num: "aB3kD9mNpQr2xYz" }),
};

// Fault Category Repository Mock ---------------
const mockCategoryRepository = {
    create: jest.fn().mockResolvedValue(mockCategory()),
    findAll: jest.fn().mockResolvedValue(mockCategoryList()),
    findByKey: jest.fn().mockResolvedValue(mockCategory()),
    update: jest.fn().mockResolvedValue(mockCategory()),
    deactivate: jest.fn().mockResolvedValue({ ...mockCategory(), active_status: false }),
};

// GPS Repository Mock ------------------

const mockGpsRepository = {
    create: jest.fn().mockResolvedValue(mockGpsLocation()),
    findByFaultId: jest.fn().mockResolvedValue(mockGpsLocation()),
    update: jest.fn().mockResolvedValue({ ...mockGpsLocation(), updated_at: "2025-02-15T11:00:00Z" }),
    delete: jest.fn().mockResolvedValue(null),
};

//  Image Repository Mock ------------------

const mockImageRepository = {
    upload: jest.fn().mockResolvedValue(mockFaultImage()),
    findAllByFaultId: jest.fn().mockResolvedValue(mockImageList()),
    findById: jest.fn().mockResolvedValue(mockFaultImage()),
    delete: jest.fn().mockResolvedValue(null),
};

//  Reference Number Generator Mock ---------------

const mockRefGenerator = {
    generate: jest.fn().mockReturnValue("aB3kD9mNpQr2xYz"),
};

// restores the original mock implementation between tests
//removes all resolved values so that defaults can be applied again in the next test
const resetAllMocks = () => {
    // Fault repository
    mockFaultRepository.create.mockReset().mockResolvedValue(mockFault());
    mockFaultRepository.findAll.mockReset().mockResolvedValue([mockFaultWithLocation()]);
    mockFaultRepository.findById.mockReset().mockResolvedValue(mockFaultWithLocation());
    mockFaultRepository.update.mockReset().mockResolvedValue(mockFault());
    mockFaultRepository.delete.mockReset().mockResolvedValue({ fault_id: 7, ref_num: "aB3kD9mNpQr2xYz" });

    // Category repository
    mockCategoryRepository.create.mockReset().mockResolvedValue(mockCategory());
    mockCategoryRepository.findAll.mockReset().mockResolvedValue(mockCategoryList());
    mockCategoryRepository.findByKey.mockReset().mockResolvedValue(mockCategory());
    mockCategoryRepository.update.mockReset().mockResolvedValue(mockCategory());
    mockCategoryRepository.deactivate.mockReset().mockResolvedValue({ ...mockCategory(), active_status: false });

    // GPS repository
    mockGpsRepository.create.mockReset().mockResolvedValue(mockGpsLocation());
    mockGpsRepository.findByFaultId.mockReset().mockResolvedValue(mockGpsLocation());
    mockGpsRepository.update.mockReset().mockResolvedValue({ ...mockGpsLocation(), updated_at: "2025-02-15T11:00:00Z" });
    mockGpsRepository.delete.mockReset().mockResolvedValue(null);

    // Image repository
    mockImageRepository.upload.mockReset().mockResolvedValue(mockFaultImage());
    mockImageRepository.findAllByFaultId.mockReset().mockResolvedValue(mockImageList());
    mockImageRepository.findById.mockReset().mockResolvedValue(mockFaultImage());
    mockImageRepository.delete.mockReset().mockResolvedValue(null);

    // Ref generator
    mockRefGenerator.generate.mockReset().mockReturnValue("aB3kD9mNpQr2xYz");
}
module.exports = {
    mockFaultRepository,
    mockCategoryRepository,
    mockGpsRepository,
    mockImageRepository,
    mockRefGenerator,
    resetAllMocks,
};