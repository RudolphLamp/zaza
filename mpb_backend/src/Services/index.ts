import { Router } from "express";

const router = Router();

// Example: GET /services
router.get("/", (req, res) => {
  res.json([{ id: "S1", name: "Delivery Service" }]);
});

export default router;
