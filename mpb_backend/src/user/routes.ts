import { Router } from "express";
import { auth } from "./auth.config";

const router = Router();

// Mount Better Auth under /api/auth
router.use("/auth", auth.handler);

export default router;