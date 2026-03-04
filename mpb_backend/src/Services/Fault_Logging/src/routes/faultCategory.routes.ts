import { Router } from "express"
import { create_category, get_all_categories, get_category_by_id, update_category, delete_category } from "../controllers/faultCategory.controller"

const router = Router()

router.post("/", create_category)
router.get("/", get_all_categories)
router.get("/:parent_category/:subcategory_name", get_category_by_id)
router.put("/:parent_category/:subcategory_name", update_category)
router.delete("/:parent_category/:subcategory_name", delete_category)

export default router
