// import request from "supertest";
// import express from "express";
// import fieldOpsRouter from "../../index";

import { describe, test, expect } from "@jest/globals";

// const app = express();
// app.use(express.json());
// app.use("/api/field-ops", fieldOpsRouter);

//NB
//Offline syncing will be moved to front end
describe("Test", () => {
  test("Test", () => {
    const result = true;
    expect(result).toBe(true);
  });
  test.skip("Test", () => {
    expect(true).toBe(true);
  });
});
// describe("POST /api/field-ops/sync", () => {
//   test("processes a valid UPDATE_STATUS action", async () => {
//     const res = await request(app)
//       .post("/api/field-ops/sync")
//       .send({
//         worker_id: 1,
//         updates: [
//           {
//             local_id: "temp-1",
//             work_order_id: 101,
//             action: "UPDATE_STATUS",
//             payload: { status: "IN_PROGRESS" },
//           },
//         ],
//       });
//     expect(res.status).toBe(200);
//     expect(res.body.processed_ids).toContain("temp-1");
//   });

//   test("processes a valid SUBMIT_EVIDENCE action", async () => {
//     const res = await request(app)
//       .post("/api/field-ops/sync")
//       .send({
//         worker_id: 1,
//         updates: [
//           {
//             local_id: "temp-2",
//             work_order_id: 102,
//             action: "SUBMIT_EVIDENCE",
//             payload: { notes: "Done.", image_base64: null },
//           },
//         ],
//       });
//     expect(res.status).toBe(200);
//     expect(res.body.processed_ids).toContain("temp-2");
//   });

//   test("fails gracefully for unknown work_order_id", async () => {
//     const res = await request(app)
//       .post("/api/field-ops/sync")
//       .send({
//         worker_id: 1,
//         updates: [
//           {
//             local_id: "temp-bad",
//             work_order_id: 9999,
//             action: "UPDATE_STATUS",
//             payload: { status: "IN_PROGRESS" },
//           },
//         ],
//       });
//     expect(res.status).toBe(200);
//     expect(res.body.failed_ids).toContain("temp-bad");
//   });

//   test("rejects payload missing worker_id", async () => {
//     const res = await request(app)
//       .post("/api/field-ops/sync")
//       .send({ updates: [] });
//     expect(res.status).toBe(400);
//   });
// });