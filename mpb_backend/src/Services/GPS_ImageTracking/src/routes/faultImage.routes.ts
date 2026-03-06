import { Router } from "express"
import { upload } from "../middleware/upload.middleware"

import { 
    upload_fault_image,
    get_fault_images,
    get_image_by_id,
    delete_fault_image
} from "../controllers/faultImage.controller"

const router = Router()

// Nested routes under fault
router.post("/faults/:faultId/fault_images", upload.single('file'), upload_fault_image)
router.get("/faults/:faultId/fault_images", get_fault_images)

// Direct image routes
router.get("/fault_images/:imageId", get_image_by_id)
router.delete("/fault_images/:imageId", delete_fault_image)

export default router