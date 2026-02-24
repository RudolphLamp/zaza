import { Router } from "express";

const router = Router();

// Example: GET /accounts
router.get("/", (req, res) => {
  res.json([{ id: "A1", name: "Main Account" }]);
});

// Example: POST /accounts
router.post("/", (req, res) => {
  const newAccount = req.body;
  res.status(201).json({ message: "Account created", account: newAccount });
});

export default router;
