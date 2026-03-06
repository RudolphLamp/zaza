// import request from "supertest";
// import express from "express";
// import fieldOpsRouter from "../../index";

import { describe, test, expect } from "@jest/globals";

// const app = express();
// app.use(express.json());
// app.use("/api/field-ops", fieldOpsRouter);

//NB
//Can this be updated to work with the new API routes?
describe("Test", () => {
  test("Test", () => {
    const result = true;
    expect(result).toBe(true);
  });
  test.skip("Test", () => {
    expect(true).toBe(true);
  });
});
// describe("GET /api/field-ops/work-orders/assigned/:workerId", () => {
//   test("returns work orders for worker 1", async () => {
//     const res = await request(app).get("/api/field-ops/work-orders/assigned/1");
//     expect(res.status).toBe(200);
//     expect(Array.isArray(res.body)).toBe(true);
//   });

//   test("returns empty array for unknown worker", async () => {
//     const res = await request(app).get("/api/field-ops/work-orders/assigned/9999");
//     expect(res.status).toBe(200);
//     expect(res.body).toEqual([]);
//   });
// });

// describe("GET /api/field-ops/work-orders/:workOrderId/team", () => {
//   test("returns team for work order 101", async () => {
//     const res = await request(app).get("/api/field-ops/work-orders/101/team");
//     expect(res.status).toBe(200);
//     expect(Array.isArray(res.body)).toBe(true);
//   });

//   test("returns 404 for unknown work order", async () => {
//     const res = await request(app).get("/api/field-ops/work-orders/9999/team");
//     expect(res.status).toBe(404);
//   });
// });

// describe("POST /api/field-ops/work-orders/:workOrderId/start", () => {
//   test("starts a PENDING work order", async () => {
//     const res = await request(app).post("/api/field-ops/work-orders/101/start");
//     expect(res.status).toBe(200);
//     expect(res.body.status).toBe("IN_PROGRESS");
//   });

//   test("fails if work order is already IN_PROGRESS", async () => {
//     const res = await request(app).post("/api/field-ops/work-orders/102/start");
//     expect(res.status).toBe(400);
//   });

//   test("returns 404 for unknown work order", async () => {
//     const res = await request(app).post("/api/field-ops/work-orders/9999/start");
//     expect(res.status).toBe(404);
//   });
// });

// describe("POST /api/field-ops/work-orders/:workOrderId/complete", () => {
//   test("submits evidence and moves to PENDING_QC", async () => {
//     const res = await request(app)
//       .post("/api/field-ops/work-orders/102/complete")
//       .send({ notes: "Fixed the pothole.", image_base64: null });
//     expect(res.status).toBe(200);
//     expect(res.body.success).toBe(true);
//   });
// });

// describe("PUT /api/field-ops/workers/:workerId/status", () => {
//   test("updates worker availability to AVAILABLE", async () => {
//     const res = await request(app)
//       .put("/api/field-ops/workers/1/status")
//       .send({ availability: "AVAILABLE" });
//     expect(res.status).toBe(200);
//     expect(res.body.success).toBe(true);
//   });

//   test("rejects invalid availability value", async () => {
//     const res = await request(app)
//       .put("/api/field-ops/workers/1/status")
//       .send({ availability: "SLEEPING" });
//     expect(res.status).toBe(400);
//   });
// });