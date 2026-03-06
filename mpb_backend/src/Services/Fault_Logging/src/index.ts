import "reflect-metadata"
import { Router } from "express"
import { AppDataSource } from "./data-source"
import faultRoutes from "./routes/fault.routes"
import faultCategoryRoutes from "./routes/faultCategory.routes"

const router = Router()

AppDataSource.initialize()
    .then(() => {
        console.log("Fault_Logging database connected")
    })
    .catch(error => console.log("Fault_Logging DB Error:", error))

router.use("/faults", faultRoutes)
router.use("/fault_categories", faultCategoryRoutes)

export default router