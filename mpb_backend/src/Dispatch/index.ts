import { Router } from "express";

const router = Router();

// Example: POST /dispatch
router.post("/", (req, res) => {
  const dispatchRequest = req.body;
  res.status(201).json({ message: "Dispatch created", dispatch: dispatchRequest });
});

// Example: POST /dispatch/test_1
router.post("/test_1", (req, res) => {
  const payload = req.body;
  res.status(201).json({
    message: "test_1 endpoint created successfully",
    data: payload
  });
});

export default router;
