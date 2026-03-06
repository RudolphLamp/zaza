import "reflect-metadata"
import express from "express"
import { AppDataSource } from "./data-source"
import faultsRoutes from "./routes/fault.routes"

const app = express()
app.use(express.json()) 

app.use("/api/services", faultsRoutes); //becomes /api/services/xxx


AppDataSource.initialize()
    .then(() => {
        console.log("Database connected")
        app.listen(3000, () => console.log("Server running on port 3000"))
    })
    .catch(error => console.log("DB Error:", error))


