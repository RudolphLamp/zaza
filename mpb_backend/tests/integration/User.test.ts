/// <reference types="jest" />
import { describe, it, expect } from "@jest/globals";
import express from "express";
import request from "supertest";
describe("User Team Demo 1 Mock-Only API", () => {
  const app = express();
  app.use(express.json());

  app.post("/api/users/register", (_req, res) => {
    return res.status(201).json({
      message: "User registered successfully. OTP verification is required.",
      user: {
        south_african_id: "9001015001081",
        first_name: "Sarah",
        last_name: "Mbeki",
        email: "sarah@example.com",
        phone_number: null,
        home_address: null,
        status: "pending_otp",
        created_at: "2026-01-01T00:00:00.000Z",
        updated_at: "2026-01-01T00:00:00.000Z",
      },
      demoOtp: "123456",
    });
  });

  app.post("/api/users/verify-otp", (_req, res) => {
    return res.status(200).json({ message: "OTP verified successfully" });
  });

  app.post("/api/users/login", (_req, res) => {
    return res.status(200).json({
      accessToken: "access_token",
      refreshToken: "refresh_token",
      user: {
        south_african_id: "9001015001081",
        first_name: "Sarah",
        last_name: "Mbeki",
        email: "sarah@example.com",
        phone_number: null,
        home_address: null,
        status: "active",
        created_at: "2026-01-01T00:00:00.000Z",
        updated_at: "2026-01-01T00:00:00.000Z",
      },
      roles: ["Resident"],
    });
  });

  app.post("/api/users/new-token", (_req, res) => {
    return res.status(200).json({ accessToken: "new_access_token" });
  });

  app.delete("/api/users/logout", (_req, res) => {
    return res.status(200).json({ message: "Logged out successfully" });
  });

  it("register returns 201 and demoOtp", async () => {
    const res = await request(app).post("/api/users/register").send({
      south_african_id: "9001015001081",
      first_name: "Sarah",
      last_name: "Mbeki",
      email: "sarah@example.com",
      password: "StrongP@ss1",
    });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("message");
    expect(res.body).toHaveProperty("user");
    expect(res.body.demoOtp).toBe("123456");
  });

  it("verify-otp returns 200", async () => {
    const res = await request(app).post("/api/users/verify-otp").send({
      south_african_id: "9001015001081",
      otp: "123456",
    });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: "OTP verified successfully" });
  });

  it("login returns 200 and roles include Resident", async () => {
    const res = await request(app).post("/api/users/login").send({
      email: "sarah@example.com",
      password: "StrongP@ss1",
    });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("accessToken");
    expect(res.body).toHaveProperty("refreshToken");
    expect(res.body).toHaveProperty("user");
    expect(Array.isArray(res.body.roles)).toBe(true);
    expect(res.body.roles).toContain("Resident");
  });

  it("new-token returns 200", async () => {
    const res = await request(app)
      .post("/api/users/new-token")
      .send({ refreshToken: "refresh_token" });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ accessToken: "new_access_token" });
  });

  it("logout returns 200", async () => {
    const res = await request(app)
      .delete("/api/users/logout")
      .send({ refreshToken: "refresh_token" });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: "Logged out successfully" });
  });
});
