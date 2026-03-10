# Testing Documentation — MPB Backend Services

## Overview

This document covers the testing strategy, stack, setup, and coverage for the MPB backend services layer. Two types of tests have been implemented: **unit tests** and **integration tests**.

---

## Testing Strategy

### Unit Tests
These Unit tests target the **service layer** in isolation. Each service method is tested independently using mocked service functions (`jest.fn()`). They verify the expected behaviour, input validation, and error handling of each service operation without involving HTTP or a real database. These are intentionally written as **executable specifications** — they document what the real service implementation must do once it is wired up.

### Integration Tests
Integration tests target the **HTTP layer** using a skeleton Express app that mirrors the real application's route structure. Routes call the mocked repository layer (`mockRepositories`) directly, simulating the full request-response cycle without a real database. These tests verify status codes, response shapes, validation rules, 404 handling, and 500 error propagation.

---

## Stack

| Tool | Purpose |
|---|---|
| **Jest** | Test runner and assertion library |
| **Supertest** | HTTP integration testing against Express apps |
| **TypeScript** | Test files are written in `.ts` |
| **ts-jest** | Compiles TypeScript test files for Jest |

---

## Dependency Installation

Run the following from the test directory:

```bash
npm install
```

This installs all dependencies defined in `package.json`, including:

```bash
npm install --save-dev jest supertest ts-jest @types/jest @types/supertest typescript
```

---

## Test Directory Structure

```
tests/services/
├── README.md
│
├── mocks/
│   ├── mockData.js           # Data factories (mockFault, mockCategory, etc.)
│   └── mockRepositories.js   # Mocked repository layer with resetAllMocks()
│
├── unit/
│   ├── faultService.test.ts
│   ├── CategoryService.test.ts
│   └── GpsandimageService.test.ts
│
└── integration/
    ├── FaultEndpoints.test.ts
    └── Categorygpsimageendpoints.test.ts
```

> Tests are run from the `mpb_backend` root using the centralized Jest configuration.

---

## Test Commands

```bash
# Run all backend tests
yarn test

# Run Services tests only
yarn jest --testPathPattern=tests/services

# Run Services unit tests only
yarn jest --testPathPattern=tests/services/unit

# Run Services integration tests only
yarn jest --testPathPattern=tests/services/integration
```

| Command | What it does |
|---|---|
| `yarn test` | Runs the full backend test suite |
| `yarn jest --testPathPattern=tests/services/unit` | Runs only Services unit tests |
| `yarn jest --testPathPattern=tests/services/integration` | Runs only Services integration tests |

---

## Mock Infrastructure

### `mocks/mockData.js`
Exports data factory functions that return consistent, overridable mock objects. Used across both unit and integration tests.

| Export | Description |
|---|---|
| `mockFault(overrides?)` | Returns a base fault object |
| `mockFaultWithLocation(overrides?)` | Returns a fault with joined GPS/location fields |
| `mockCreateFaultBody(overrides?)` | Returns a valid POST body for fault creation |
| `mockCategory(overrides?)` | Returns a base fault category object |
| `mockCategoryList()` | Returns an array of categories across all parent types |
| `mockGpsLocation(overrides?)` | Returns a GPS location record |
| `mockGpsBody(overrides?)` | Returns a valid GPS POST body |
| `mockFaultImage(overrides?)` | Returns a single fault image record |
| `mockImageList()` | Returns an array of fault images |
| `VALID_STATUSES` | Array of all valid fault status values |
| `VALID_PRIORITIES` | Array of all valid priority values |
| `VALID_PARENT_CATEGORIES` | Array of all valid parent categories |
| `VALID_IMAGE_TYPES` | Array of valid image type values |

### `mocks/mockRepositories.js`
Exports `jest.fn()` mocks for each repository method, pre-configured with default resolved values. The `resetAllMocks()` function uses `mockReset()` followed by re-applying all defaults — ensuring complete test isolation between runs.

| Repository | Methods |
|---|---|
| `mockFaultRepository` | `create`, `findAll`, `findById`, `update`, `delete` |
| `mockCategoryRepository` | `create`, `findAll`, `findByKey`, `update`, `deactivate` |
| `mockGpsRepository` | `create`, `findByFaultId`, `update`, `delete` |
| `mockImageRepository` | `upload`, `findAllByFaultId`, `findById`, `delete` |
| `mockRefGenerator` | `generate` |

> `resetAllMocks()` must be called in `beforeEach()` in every test file to guarantee test isolation.

---

## Unit Test Files

### `unit/faultService.test.ts`
Tests the fault service layer covering all CRUD operations.

| Describe Block | What is tested |
|---|---|
| `createFault()` | Fault creation with ref_num and Logged status, GPS coordinates, address fallback, all valid priorities, all valid categories, missing user_id, missing location data, invalid priority |
| `getFaultById()` | Returns fault for valid ID, throws on missing ID, throws on DB error |
| `getAllFaults()` | Returns array of faults, throws on DB error |
| `updateFault()` | Updates fault status, throws on missing ID, throws on DB error |
| `deleteFault()` | Returns fault_id and ref_num on delete, throws on missing ID, throws on DB error |

### `unit/CategoryService.test.ts`
Tests the category service layer covering full category lifecycle including soft deletion.

| Describe Block | What is tested |
|---|---|
| `createCategory()` | Category creation with active_status true, all valid parent categories, all valid priorities, duplicate composite key rejection, missing parent_category, missing subcategory_name, invalid default_priority |
| `getAllCategories()` | Returns active categories only, excludes inactive categories, returns empty array when none exist |
| `getCategoryByKey()` | Returns category by composite key, throws for inactive category, throws for non-existent category |
| `updateCategory()` | Updates allowed fields, rejects invalid priority, blocks composite key modification, supports partial updates, throws for non-existent category |
| `deactivateCategory()` | Sets active_status to false, preserves row fields after deactivation, throws for non-existent category |

### `unit/GpsandimageService.test.ts`
Tests both the GPS location service and the image upload service.

| Describe Block | What is tested |
|---|---|
| `tagGpsToFault()` | Tags coordinates to a fault, stores correct coordinate values, throws on duplicate GPS, throws on missing latitude, throws on missing longitude, throws when fault not found |
| `getGpsForFault()` | Returns GPS record for valid fault, throws when no GPS exists |
| `updateGps()` | Updates coordinates and stamps updated_at, throws when GPS not found |
| `deleteGps()` | Returns null on success, throws when GPS not found |
| `uploadImage()` | Returns image record with url and timestamps, accepts all valid image types, rejects invalid file types, throws when fault not found, returns publicly accessible URL |
| `getAllImagesForFault()` | Returns all images, returns both image types, filters by image_type, returns empty array, throws when fault not found |
| `getImageById()` | Returns image by ID, throws for non-existent image |
| `deleteImage()` | Returns null on success, throws for non-existent image |

---

## Integration Test Files

### `integration/FaultEndpoints.test.ts`
Tests the HTTP layer for all fault endpoints. Routes use `mockFaultRepository`.

| Endpoint | Status codes tested |
|---|---|
| `POST /api/services/faults` | 201 (valid request, coordinates only), 400 (missing user_id, missing parent_category, no location data), 500 (repository throws) |
| `GET /api/services/faults` | 200 (array with location data, valid filters pass through to repo), 400 (invalid status, priority, parent_category filters), 500 (repository throws) |
| `GET /api/services/faults/:fault_id` | 200 (full fault shape with location), 400 (non-numeric ID), 404 (repo returns null), 500 (repository throws) |
| `PUT /api/services/faults/:fault_id` | 200 (updated fault, resolved_at stamped on Resolved, null for non-Resolved), 400 (invalid status, invalid priority, non-numeric ID), 404 (repo returns null), 500 (repository throws) |
| `DELETE /api/services/faults/:fault_id` | 200 (fault_id and ref_num returned), 400 (non-numeric ID), 404 (repo returns null), 500 (repository throws) |

### `integration/Categorygpsimageendpoints.test.ts`
Tests the HTTP layer for category, GPS, and image endpoints. Routes use `mockCategoryRepository`, `mockGpsRepository`, and `mockImageRepository`.

| Endpoint | Status codes tested |
|---|---|
| `POST /api/services/fault_categories` | 201 (complete category shape), 400 (missing parent_category, missing subcategory_name, invalid parent_category, invalid default_priority), 500 (repository throws) |
| `GET /api/services/fault_categories` | 200 (array of active categories), 500 (repository throws) |
| `GET /api/services/fault_categories/:parent/:sub` | 200 (full category shape), 404 (repo returns null), 500 (repository throws) |
| `PUT /api/services/fault_categories/:parent/:sub` | 200 (updated category), 400 (composite key modification, invalid priority), 404 (repo returns null), 500 (repository throws) |
| `DELETE /api/services/fault_categories/:parent/:sub` | 200 (active_status false), 404 (repo returns null), 500 (repository throws) |
| `POST /api/faults/:fault_id/gps_location` | 201 (GPS record created), 400 (missing latitude, missing longitude, non-numeric ID), 409 (GPS already exists), 500 (repository throws) |
| `GET /api/faults/:fault_id/gps_location` | 200 (GPS record with coordinates), 404 (repo returns null), 500 (repository throws) |
| `PUT /api/faults/:fault_id/gps_location` | 200 (updated coordinates with updated_at), 404 (repo returns null), 500 (repository throws) |
| `DELETE /api/faults/:fault_id/gps_location` | 200 (null response), 404 (repo returns null), 500 (repository throws) |
| `POST /api/faults/:fault_id/fault_images` | 201 (image record with URL), 400 (missing image_type, invalid image_type, non-numeric ID), 500 (repository throws) |
| `GET /api/faults/:fault_id/fault_images` | 200 (image array, filtered by image_type), 400 (invalid image_type filter), 500 (repository throws) |
| `GET /api/fault_images/:image_id` | 200 (image record), 404 (repo returns null), 500 (repository throws) |
| `DELETE /api/fault_images/:image_id` | 200 (null response), 404 (repo returns null), 500 (repository throws) |

---

## Notes

- The skeleton Express app in each integration test file is a **temporary stand-in** for the real application. Once the real app exists, replace it with `import app from "../../src/app"` and remove the route definitions from the test files.
- Unit tests currently mock the service functions directly (`jest.fn()`). Once the real service implementations exist, these tests should be updated to import and call the actual functions, with `mockRepositories` injected as the dependency.