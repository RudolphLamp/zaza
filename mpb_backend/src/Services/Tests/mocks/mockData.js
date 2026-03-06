

//  Fault Mocks --------------------

const mockFault = (overrides = {}) => ({
    fault_id: 7,
    ref_num: "aB3kD9mNpQr2xYz",
    user_id: 1,
    parent_category: "Water",
    subcategory_name: "Burst Pipe",
    title: "Pipe burst on Main St",
    description: "Water flooding the pavement",
    priority: "HIGH",
    status: "Logged",
    gps_id: 4,
    created_at: "2026-03-01T08:00:00Z",
    updated_at: "2026-03-01T08:00:00Z",
    resolved_at: null,
    ...overrides,
});

const mockFaultWithLocation = (overrides = {}) => ({
    ...mockFault(),
    default_priority: "HIGH",
    department_assigned: "Water & Sanitation",
    latitude: -25.7479,
    longitude: 28.2293,
    address: "123 Church St, Pretoria",
    ...overrides,
});

const mockCreateFaultBody = (overrides = {}) => ({
    user_id: 1,
    parent_category: "Water",
    subcategory_name: "Burst Pipe",
    title: "Pipe burst on Main St",
    description: "Water flooding the pavement",
    priority: "HIGH",
    address: "Ooga Booga St, Pretoria",
    ...overrides,
});

//  Fault Category Mocks -----------------─

const mockCategory = (overrides = {}) => ({
    parent_category: "Water",
    subcategory_name: "Burst Pipe",
    description: "A pipe that has burst and is causing water loss",
    default_priority: "HIGH",
    department_assigned: "Water & Sanitation",
    estimated_resolution_time: "04:00:00",
    requires_field_work: true,
    active_status: true,
    ...overrides,
});

const mockCategoryList = () => [
    mockCategory(),
    mockCategory({
        parent_category: "Roads",
        subcategory_name: "Pothole",
        description: "A hole or depression in a road surface",
        default_priority: "MED",
        department_assigned: "Roads & Transport",
        estimated_resolution_time: "08:00:00",
    }),
    mockCategory({
        parent_category: "Electricity",
        subcategory_name: "Power Outage",
        description: "Complete loss of electrical power to an area",
        default_priority: "CRITICAL",
        department_assigned: "Electrical Services",
        estimated_resolution_time: "06:00:00",
    }),
    mockCategory({
        parent_category: "Sanitation",
        subcategory_name: "Blocked Drain",
        description: "A drain that is blocked and causing overflow",
        default_priority: "HIGH",
        department_assigned: "Sanitation Services",
        estimated_resolution_time: "05:00:00",
    }),
];

// Mock GPS ---------------------

const mockGpsLocation = (overrides = {}) => ({
    fault_id: 5,
    latitude: -26.2041,
    longitude: 28.0473,
    captured_at: "2025-02-15T10:45:00Z",
    ...overrides,
});

const mockGpsBody = (overrides = {}) => ({
    latitude: -26.2041,
    longitude: 28.0473,
    ...overrides,
});

// Mock Images --------------------─

const mockFaultImage = (overrides = {}) => ({
    image_id: 12,
    fault_id: 5,
    image_url: "https://yourdomain.com/uploads/a93k2m1s.jpg",
    image_type: "initial_report",
    uploaded_by: 3,
    uploaded_at: "2025-02-15T10:32:00Z",
    ...overrides,
});

const mockImageList = () => [
    mockFaultImage(),
    mockFaultImage({
        image_id: 13,
        image_url: "https://yourdomain.com/uploads/b82kd9d.jpg",
        image_type: "completion_evidence",
        uploaded_at: "2025-02-16T14:10:00Z",
    }),
];

// API Response -------------

const successResponse = (data) => ({ status: "success", message: expect.any(String), response: data });
const errorResponse = (message = expect.any(String)) => ({ status: "error", message, response: null });

// Enum Values ------------------

const VALID_STATUSES = ["Logged", "Pending", "In Progress", "Quality Check", "Resolved", "Closed"];
const VALID_PRIORITIES = ["LOW", "MED", "HIGH", "CRITICAL"];
const VALID_PARENT_CATEGORIES = ["Water", "Electricity", "Roads", "Sanitation"];
const VALID_IMAGE_TYPES = ["initial_report", "completion_evidence"];

module.exports = {
    mockFault,
    mockFaultWithLocation,
    mockCreateFaultBody,
    mockCategory,
    mockCategoryList,
    mockGpsLocation,
    mockGpsBody,
    mockFaultImage,
    mockImageList,
    successResponse,
    errorResponse,
    VALID_STATUSES,
    VALID_PRIORITIES,
    VALID_PARENT_CATEGORIES,
    VALID_IMAGE_TYPES,
};