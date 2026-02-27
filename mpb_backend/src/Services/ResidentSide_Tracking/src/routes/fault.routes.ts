import { Router } from "express";
import { create_ref_num } from "../controllers/fault.controller";

const router = Router();

router.get("/generate" , create_ref_num);

export default router;