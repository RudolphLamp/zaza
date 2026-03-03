import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import swaggerDocument from "./swagger";
import userRoutes from "./user/routes";
import accountsRoutes from "./Accounts";
import servicesRoutes from "./Services";
import dispatchRoutes from "./Dispatch";
import fieldOpsRoutes from "./FieldOps";
import { auth } from "./user/auth.config";
import { toNodeHandler } from "better-auth/node";
import "reflect-metadata";
import dotenv from "dotenv";
import { initORM } from "./user/ORMinit";
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());

app.all("/api/auth/*splat", toNodeHandler(auth))
app.use(express.json());

// Example route
app.get("/api/hello", (req, res) => {
  res.json({ message: "Hello from backend!" });
});

app.use("/api/users", userRoutes);
app.use("/api/accounts", accountsRoutes);
app.use("/api/services", servicesRoutes);
app.use("/api/dispatch", dispatchRoutes);
app.use("/api/field-ops", fieldOpsRoutes);

// Serve raw OpenAPI JSON for tooling (e.g. openapi-typescript)
app.get("/openapi.json", (req, res) => {
  res.json(swaggerDocument);
});

// Swagger docs
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// method required to initialise datasource for typeORM
const callORMInit = async () => {
    try{
        await initORM();
    }
    catch(error){
        console.error("User Team TypeORM initialisation failed", error);
        process.exit(1);
    }
};

callORMInit();
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
  console.log(`Swagger docs available at http://localhost:${PORT}/api-docs`);
});
