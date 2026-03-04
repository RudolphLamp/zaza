import dotenv from "dotenv";
dotenv.config(); // 🔥 MUST be first

import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import swaggerDocument from "./swagger";
import userRoutes from "./user";
import accountsRoutes from "./Accounts";
import servicesRoutes from "./Services";
import dispatchRoutes from "./Dispatch";
import fieldOpsRoutes from "./FieldOps";
import "reflect-metadata";
import { initORM } from "./user/ORMinit";

const app = express();
const PORT = process.env.PORT || 3001;

const defaultDevOrigins = [
  "http://localhost:3000",
  "http://localhost:3001",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:3001",
];

const configuredOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins = Array.from(
  new Set([...defaultDevOrigins, ...configuredOrigins])
);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser clients like curl/Postman (no Origin header).
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);
app.use(express.json());



/**
 * Example route
 */
app.get("/api/hello", (req, res) => {
  res.json({ message: "Hello from backend!" });
});

/**
 * Your existing domain routes
 */
app.use("/api/users", userRoutes);
app.use("/api/accounts", accountsRoutes);
app.use("/api/services", servicesRoutes);
app.use("/api/dispatch", dispatchRoutes);
app.use("/api/field-ops", fieldOpsRoutes);

/**
 * Serve raw OpenAPI JSON
 */
app.get("/openapi.json", (req, res) => {
  res.json(swaggerDocument);
});

/**
 * Swagger docs
 */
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
