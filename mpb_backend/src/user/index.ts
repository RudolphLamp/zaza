import { Router } from "express";

const router = Router();

// Example: GET /users
router.get("/", (req, res) => {
  res.json([{ id: "1", email: "user@example.com" }]);
});

// Example: POST /users
router.post("/", (req, res) => {
  const newUser = req.body;
  res.status(201).json({ message: "User created", user: newUser });
});

export default router;
