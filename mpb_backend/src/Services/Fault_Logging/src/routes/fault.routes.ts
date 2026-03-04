import { Router } from "express"
import { create_fault, get_all_faults, get_fault_by_id, update_fault, delete_fault } from "../controllers/fault.controller"

const router = Router()

router.post("/", create_fault)
router.get("/", get_all_faults)
router.get("/:id(\\d+)", get_fault_by_id)
router.put("/:id(\\d+)", update_fault)
router.delete("/:id(\\d+)", delete_fault)

export default router
