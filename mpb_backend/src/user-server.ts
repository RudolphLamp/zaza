import dotenv from "dotenv";
import path from "node:path";

dotenv.config({ path: path.resolve(process.cwd(), "../.env") });
dotenv.config();

import express from "express";
import cors from "cors";
import userRoutes from "./user";

export const userApp = express();
const PORT = Number(process.env.USER_SERVICE_PORT || 3002);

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

userApp.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);
userApp.use(express.json());

userApp.get("/health/users", (_req, res) => {
  res.json({ status: "ok", service: "users" });
});

userApp.use("/api/users", userRoutes);

if (process.env.NODE_ENV !== "test") {
  userApp.listen(PORT, () => {
    console.log(`Users service running on http://localhost:${PORT}`);
  });
}
