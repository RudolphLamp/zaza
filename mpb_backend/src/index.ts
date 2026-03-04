import "dotenv/config";
import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import swaggerDocument from "./swagger";
import userRoutes from "./user";
import accountsRoutes from "./Accounts";
import servicesRoutes from "./Services";
import dispatchRoutes from "./Dispatch";
import fieldOpsRoutes from "./FieldOps";

export const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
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

//Add if statement so app doesnt listen during tests
if (process.env.NODE_ENV !== 'test'){
  
  app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
    console.log(`Swagger docs available at http://localhost:${PORT}/api-docs`);
  });
}

