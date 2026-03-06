import { Router } from "express";
import "reflect-metadata" // (should be)included globally somewhere somehow

const router = Router();


// Example: GET /services
router.get("/", (req, res) => {
  res.json([{ id: "S1", name: "Delivery Service" }]);
});

export default router;
