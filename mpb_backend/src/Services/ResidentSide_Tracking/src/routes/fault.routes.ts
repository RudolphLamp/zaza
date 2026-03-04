import { Router } from "express";
import {
    create_ref_num,

    get_by_status_location,
    get_by_priority_location,

    get_user_faults,
    get_user_fault_count,

    get_location_faults,

    get_fault_by_ref_num,
    get_fault_status,
    remove_fault,    
} from "../controllers/fault.controller";


const router = Router();

//faults/generate 
router.get("/generate" , create_ref_num);

//GET
// Track by reference number
router.get("/fault/ref-num/:ref_num", get_fault_by_ref_num);

//status lookup
router.get("/fault/status/ref/:ref_num", get_fault_status);

// Faults by status + location
router.get("/fault/status/:status/lon/:longitude/lat/:latitude", get_by_status_location);

// Faults by priority + location
router.get("/fault/priority/:defaultPriority/lon/:longitude/lat/:latitude", get_by_priority_location);

// All faults reported by a user
router.get("/user/:user_id/faults", get_user_faults);

// Count faults by user
router.get("/user/:user_id/fault/count", get_user_fault_count);

// Faults in a GPS area
router.get("/faults/lon/:longitude/lat/:latitude", get_location_faults)

//DELETE
router.delete("/fault/remove/:ref_num", remove_fault);

export default router;