import bcrypt from "bcrypt";
import request from "supertest";
import { app } from "../../../src/index";
import { prisma } from "../../../src/prisma";
import { rateLimitStore } from "../../../src/user";

const TEST_PASSWORD = "StrongPassword123!";

async function createUser(overrides?: {
  south_african_id?: string;
  email?: string;
  password?: string;
}) {
  const south_african_id = overrides?.south_african_id ?? "0101015001081";
  const email = overrides?.email ?? "test@example.com";
  const password = overrides?.password ?? TEST_PASSWORD;
  const password_hash = await bcrypt.hash(password, 12);

  return prisma.user.create({
    data: {
      south_african_id,
      email,
      password_hash,
      first_name: "Integration",
      last_name: "Tester",
      status: "active",
    },
  });
}

const createAndLoginUser = async () => {
  const user = await createUser();

  const loginResponse = await request(app)
    .post("/api/users/login")
    .send({ email: user.email, password: TEST_PASSWORD });

  if (loginResponse.status !== 200) {
    throw new Error(
      `Login helper failed: ${loginResponse.status} ${JSON.stringify(loginResponse.body)}`
    );
  }

  return {
    user,
    token: loginResponse.body.accessToken as string,
  };
};

describe("User integration tests", () => {
  beforeEach(async () => {
    rateLimitStore.clear();
    await prisma.authOtp.deleteMany();
    await prisma.user.deleteMany();
    await prisma.role.upsert({
      where: { name: "Resident" },
      update: {},
      create: { name: "Resident", description: "Resident role for integration tests" },
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe("Profile retrieval and update", () => {
    it("should allow an authenticated user to fetch their own profile", async () => {
      const { user, token } = await createAndLoginUser();
      const response = await request(app)
        .get("/api/users/get-profile")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.email).toBe(user.email);
      expect(response.body.first_name).toBe(user.first_name);
    });

    it("should allow an authenticated user to update their profile", async () => {
      const { user, token } = await createAndLoginUser();
      const updatePayload = {
        first_name: "Updated",
        phone_number: "0123456789",
      };

      const response = await request(app)
        .put("/api/users/update-profile")
        .set("Authorization", `Bearer ${token}`)
        .send(updatePayload);

      expect(response.status).toBe(200);
      expect(response.body.user.first_name).toBe(updatePayload.first_name);
      expect(response.body.user.phone_number).toBe(updatePayload.phone_number);

      const dbUser = await prisma.user.findUnique({
        where: { south_african_id: user.south_african_id },
      });
      expect(dbUser?.first_name).toBe(updatePayload.first_name);
    });

    it("should return a validation error response for invalid update payload", async () => {
      const { token } = await createAndLoginUser();

      const response = await request(app)
        .put("/api/users/update-profile")
        .set("Authorization", `Bearer ${token}`)
        .send({ first_name: "" });

      expect(response.status).toBe(400);
      expect(response.body.error).toBeDefined();
    });

    it("should reject unauthenticated requests to profile endpoints", async () => {
      const response = await request(app).get("/api/users/get-profile");
      expect(response.status).toBe(401);
    });
  });

  describe("Password reset flow", () => {
    it("should return success for a valid ID in the reset flow", async () => {
      const user = await createUser({
        south_african_id: "9001015001081",
        email: "reset.valid@example.com",
      });

      const response = await request(app)
        .post("/api/users/verify-id")
        .send({ south_african_id: user.south_african_id });

      expect(response.status).toBe(200);
      expect(response.body.can_proceed).toBe(true);
    });

    it("should return an error for an invalid ID format", async () => {
      const response = await request(app)
        .post("/api/users/verify-id")
        .send({ south_african_id: "0000" });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe("Invalid south_african_id format");
    });

    it("should accept a valid new password", async () => {
      const user = await createUser({
        south_african_id: "9201015001081",
        email: "reset.password@example.com",
      });

      const response = await request(app).post("/api/users/reset-password").send({
        south_african_id: user.south_african_id,
        password: "SuperNewPassword123!",
      });

      expect(response.status).toBe(200);
      expect(response.body.message).toBe("Password updated successfully");
    });

    it("should reject an invalid new password", async () => {
      const user = await createUser({
        south_african_id: "9301015001081",
        email: "reset.weak@example.com",
      });

      const response = await request(app).post("/api/users/reset-password").send({
        south_african_id: user.south_african_id,
        password: "weak",
      });

      expect(response.status).toBe(400);
      expect(response.body.error).toBeDefined();
    });
  });

  describe("OTP registration flow", () => {
    it("should trigger OTP verification record on registration", async () => {
      const registerPayload = {
        south_african_id: "8001015001081",
        first_name: "New",
        last_name: "Resident",
        email: "new.resident@gmail.com",
        password: "StrongPassword123!",
      };

      const response = await request(app)
        .post("/api/users/register")
        .send(registerPayload);

      expect(response.status).toBe(201);
      expect(response.body.message).toBe("User registered successfully.");
      expect(response.body.user.email).toBe(registerPayload.email);

      const dbUser = await prisma.user.findUnique({
        where: { email: registerPayload.email },
      });
      expect(dbUser).not.toBeNull();

      const otpRecord = await prisma.authOtp.findFirst({
        where: {
          south_african_id: registerPayload.south_african_id,
          purpose: "REGISTRATION",
          is_used: false,
        },
        orderBy: { created_at: "desc" },
      });
      expect(otpRecord).not.toBeNull();
    });

    it("should succeed when a valid registration OTP is provided", async () => {
      const user = await createUser({
        south_african_id: "8101015001081",
        email: "otp.valid@example.com",
      });
      const otp = "123456";
      const otpHash = await bcrypt.hash(otp, 10);

      await prisma.authOtp.create({
        data: {
          south_african_id: user.south_african_id,
          otp_hash: otpHash,
          purpose: "REGISTRATION",
          expires_at: new Date(Date.now() + 5 * 60 * 1000),
          is_used: false,
        },
      });

      const response = await request(app).post("/api/users/verify-otp").send({
        email: user.email,
        otp,
        type: "REGISTRATION",
      });

      expect(response.status).toBe(200);
      expect(response.body.accessToken).toBeDefined();
      expect(response.body.refreshToken).toBeDefined();
    });

    it("should fail when an invalid OTP is provided", async () => {
      const user = await createUser({
        south_african_id: "8201015001081",
        email: "otp.invalid@example.com",
      });
      const otpHash = await bcrypt.hash("123456", 10);

      await prisma.authOtp.create({
        data: {
          south_african_id: user.south_african_id,
          otp_hash: otpHash,
          purpose: "REGISTRATION",
          expires_at: new Date(Date.now() + 5 * 60 * 1000),
          is_used: false,
        },
      });

      const response = await request(app).post("/api/users/verify-otp").send({
        email: user.email,
        otp: "000000",
        type: "REGISTRATION",
      });

      expect(response.status).toBe(401);
      expect(response.body.error).toBe("Invalid OTP");
    });

    it("should fail when an expired OTP is provided", async () => {
      const user = await createUser({
        south_african_id: "8301015001081",
        email: "otp.expired@example.com",
      });
      const otp = "123456";
      const otpHash = await bcrypt.hash(otp, 10);

      await prisma.authOtp.create({
        data: {
          south_african_id: user.south_african_id,
          otp_hash: otpHash,
          purpose: "REGISTRATION",
          expires_at: new Date(Date.now() - 60 * 1000),
          is_used: false,
        },
      });

      const response = await request(app).post("/api/users/verify-otp").send({
        email: user.email,
        otp,
        type: "REGISTRATION",
      });

      expect(response.status).toBe(401);
      expect(response.body.error).toBe("Invalid or expired OTP");
    });

    it("should not trigger OTP for standard login flow", async () => {
      const user = await createUser({
        south_african_id: "8401015001081",
        email: "otp.login@example.com",
      });

      const beforeCount = await prisma.authOtp.count({
        where: {
          south_african_id: user.south_african_id,
          purpose: "LOGIN",
        },
      });

      const loginResponse = await request(app)
        .post("/api/users/login")
        .send({ email: user.email, password: TEST_PASSWORD });

      const afterCount = await prisma.authOtp.count({
        where: {
          south_african_id: user.south_african_id,
          purpose: "LOGIN",
        },
      });

      expect(loginResponse.status).toBe(200);
      expect(loginResponse.body.accessToken).toBeDefined();
      expect(afterCount).toBe(beforeCount);
    });
  });

  describe("Account activity endpoint", () => {
    it("should return only authenticated user's account-activity events with required fields", async () => {
      const { user, token } = await createAndLoginUser();
      const otherUser = await createUser({
        south_african_id: "9901015001081",
        email: "other.activity.user@example.com",
      });

      await prisma.auditLog.createMany({
        data: [
          {
            south_african_id: user.south_african_id,
            action: "USER_LOGIN",
            details: { description: "Login completed" },
          },
          {
            south_african_id: user.south_african_id,
            action: "MANUAL_TEST_EVENT",
            details: { description: "Should be filtered out" },
          },
          {
            south_african_id: otherUser.south_african_id,
            action: "USER_PASSWORD_RESET",
            details: { description: "Other user event" },
          },
        ],
      });

      const response = await request(app)
        .get("/api/users/activity-history?limit=10")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.status).toBe("success");
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);

      const item = response.body.data[0];
      expect(item).toHaveProperty("id");
      expect(item).toHaveProperty("action");
      expect(item).toHaveProperty("description");
      expect(item).toHaveProperty("performedAt");
      expect(item).not.toHaveProperty("application");
      expect(["USER_LOGIN", "USER_LOGOUT", "USER_PASSWORD_RESET", "USER_REGISTERED", "USER_REGISTERED_AND_VERIFIED", "USER_LOGIN_VIA_OTP", "USER_PROFILE_UPDATED", "ACCOUNT_LINKED", "ACCOUNT_UNLINKED", "ADMIN_USER_ROLE_CHANGED", "ADMIN_USER_STATUS_CHANGED"]).toContain(item.action);

      const actions = response.body.data.map((entry: { action: string }) => entry.action);
      expect(actions).not.toContain("MANUAL_TEST_EVENT");
      expect(response.body.data.some((entry: { description: string }) => entry.description === "Other user event")).toBe(false);

      response.body.data.forEach((entry: { actor?: string; status?: string }) => {
        if (entry.actor !== undefined) {
          expect(typeof entry.actor).toBe("string");
        }
        if (entry.status !== undefined) {
          expect(["ok", "failed"]).toContain(entry.status);
        }
      });
    });

    it("should return 401 if no token is provided", async () => {
      const response = await request(app).get("/api/users/activity-history");
      expect(response.status).toBe(401);
      expect(response.body.error).toBeDefined();
    });
  });
});
