import { Router } from "express";
import {
    create_ref_num,

    get_fault_by_id,
    get_fault_by_cat_id,
    get_by_status_location,
    get_by_priority_location,

    get_user_faults,
    get_user_fault_count,

    get_location_faults,

    get_fault_details,
    get_fault_by_ref_num,
    get_fault_status,

    update_fault_description,
    update_fault_location,
    update_fault_title,
    cancel_fault, 

    remove_fault,
    add_fault
    


} from "../controllers/fault.controller";


const router = Router();

//faults/generate 
router.get("/generate" , create_ref_num);

//GET
// Track fault minimal resp body //only returns refNum, status and created/upated At
router.get("/fault-id/:fault_id", get_fault_by_id);

// Full fault details
router.get("/details/:fault_id", get_fault_details);


// Track by reference number
router.get("/ref-num/:ref_num", get_fault_by_ref_num);


//status lookup
router.get("/status/ref/:ref_num", get_fault_status);


// Faults by category
router.get("/category/:category_id", get_fault_by_cat_id);


// Faults by status + location
router.get("/status/:status/gps/:gps_id", get_by_status_location);


// Faults by priority + location
router.get("/priority/:defaultPriority/gps/:gps_id", get_by_priority_location);


// All faults reported by a user
router.get("/user/:user_id", get_user_faults);


// Count faults by user
router.get("/user/:user_id/count", get_user_fault_count);


// Faults in a GPS area
router.get("/gps/:gps_id", get_location_faults);

// PATCH(UPDATE)
//update the description of a fault
router.patch("/ref-num/:ref_num/description", update_fault_description);

//update the description of a fault
router.patch("/ref-num/:ref_num/location", update_fault_location);

//update the description of a fault
router.patch("/ref-num/:ref_num/title", update_fault_title);

//updates fault status to closed
router.patch("/ref-num/:ref_num/cancel", cancel_fault);

//DELETE
router.delete("/remove/:ref_num", remove_fault);

//POST
router.post("/add",add_fault);

export default router;