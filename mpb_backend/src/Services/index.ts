import { Router } from "express";
import "reflect-metadata"
import faultLoggingRouter from "./Fault_Logging/src/index"

const router = Router();

router.use("/", faultLoggingRouter)

export default router;
