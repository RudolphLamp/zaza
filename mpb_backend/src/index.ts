/**
 * Main entry point for the backend server.
 * This file configures Express, CORS, and sets up routing for the application.
 */
import dotenv from "dotenv";
import path from "node:path";

dotenv.config({ path: path.resolve(process.cwd(), "../.env") });
dotenv.config();

import express from "express";
import cors from "cors";
import { createProxyMiddleware, fixRequestBody } from "http-proxy-middleware";
import swaggerUi from "swagger-ui-express";
import swaggerDocument from "./swagger";
import userRoutes from "./user";
import accountsRoutes from "./Accounts";
import servicesRoutes from "./Services";
import dispatchRoutes from "./Dispatch";
import fieldOpsRoutes from "./FieldOps";

export const app = express();
const PORT = process.env.PORT || 3001;
const USER_SERVICE_URL = process.env.USER_SERVICE_URL;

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
if (USER_SERVICE_URL) {
  app.use(
    "/api/users",
    createProxyMiddleware({
      target: USER_SERVICE_URL,
      changeOrigin: true,
      on: {
        proxyReq: fixRequestBody,
      },
    })
  );
} else {
  app.use("/api/users", userRoutes);
}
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
if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
    if (USER_SERVICE_URL) {
      console.log(`User requests are proxied to ${USER_SERVICE_URL}`);
    }
    console.log(`Swagger docs available at http://localhost:${PORT}/api-docs`);
  });
}
