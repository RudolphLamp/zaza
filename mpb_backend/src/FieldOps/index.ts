import { Router } from "express";

const router = Router();

// Example: GET /field-ops
router.get("/", (req, res) => {
  res.json([{ id: "F1", operation: "Survey" }]);
});

export default router;
