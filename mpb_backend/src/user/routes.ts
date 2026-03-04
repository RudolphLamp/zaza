import { Router } from "express";
import { register } from "./register";

const router = Router();

/**
 * POST /api/auth/register
 */
router.post("/register", register);

export default router;