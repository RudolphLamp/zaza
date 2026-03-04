import { Router, Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt, { JwtPayload } from "jsonwebtoken";
import { PoolClient } from "pg";
import { ServerClient } from "postmark";
import { pool } from "./db";

const router = Router();

const OTP_PURPOSE_VERIFY_REGISTRATION = "verify_registration";
const ACCESS_TOKEN_TTL = "15m";
const REFRESH_TOKEN_TTL = "7d";
const DUMMY_PASSWORD_HASH =
  "$2b$10$uA0A2Y8Y3c2gY6h0cU08qu5W9v5GfG6xqD4avf5ufjI8z0sfnm9Q2";

type RateLimitRecord = {
  count: number;
  resetAt: number;
};

type PublicUser = {
  south_african_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string | null;
  home_address: string | null;
  status: string | null;
  created_at: string | null;
  updated_at: string | null;
};

const rateLimitStore = new Map<string, RateLimitRecord>();

function getRequiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function consumeRateLimit(
  key: string,
  maxAttempts: number,
  windowMs: number
): boolean {
  const now = Date.now();
  const existing = rateLimitStore.get(key);

  if (!existing || now > existing.resetAt) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }

  existing.count += 1;
  rateLimitStore.set(key, existing);
  return existing.count > maxAttempts;
}

function getRateLimitKey(req: Request, routeName: string, subject: string): string {
  return `${routeName}:${req.ip || "unknown-ip"}:${subject.toLowerCase()}`;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidSouthAfricanId(id: string): boolean {
  return /^\d{13}$/.test(id);
}

function isValidPhoneNumber(phone: string): boolean {
  return /^\+?\d{7,15}$/.test(phone);
}

function isValidName(name: string): boolean {
  return /^[a-zA-Z\s'-]{2,100}$/.test(name);
}

function isStrongPassword(password: string): boolean {
  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,72}$/.test(password);
}

function sanitizeText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizePhone(phone: unknown): string | null {
  if (typeof phone !== "string") return null;
  const normalized = phone.replace(/\s+/g, "");
  return normalized.length > 0 ? normalized : null;
}

function generateOtp(): string {
  return `${Math.floor(100000 + Math.random() * 900000)}`;
}

type SendOtpEmailResult =
  | { sent: true }
  | { sent: false; reason: "not_configured" | "provider_error" };

// Manual test:
// 1) Start API with valid POSTMARK_API_TOKEN and POSTMARK_FROM_EMAIL.
// 2) Call POST /api/users/register with a real email address.
// 3) Confirm OTP email arrives, then verify with POST /api/users/verify-otp.
async function sendOtpEmail(
  toEmail: string,
  otp: string,
  expiresMinutes: number
): Promise<SendOtpEmailResult> {
  const apiToken = process.env.POSTMARK_API_TOKEN;
  const fromEmail = process.env.POSTMARK_FROM_EMAIL;

  if (!apiToken || !fromEmail) {
    return { sent: false, reason: "not_configured" };
  }

  const client = new ServerClient(apiToken);

  try {
    await client.sendEmail({
      From: fromEmail,
      To: toEmail,
      Subject: "Your OTP Verification Code",
      HtmlBody: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">OTP Verification</h2>
          <p>Your one-time password (OTP) is:</p>
          <h3>${otp}</h3>
          <p>This code is valid for ${expiresMinutes} minutes.</p>
          <p><strong>Do not share this code.</strong></p>
        </div>
      `,
      TextBody: `Your one-time password (OTP) is: ${otp}\nThis code is valid for ${expiresMinutes} minutes.\nDo not share this code.`,
    });

    return { sent: true };
  } catch (error) {
    console.error("Failed to send OTP email:", error);
    return { sent: false, reason: "provider_error" };
  }
}

function toPublicUser(row: any): PublicUser {
  return {
    south_african_id: row.south_african_id,
    first_name: row.first_name,
    last_name: row.last_name,
    email: row.email,
    phone_number: row.phone_number ?? null,
    home_address: row.home_address ?? null,
    status: row.status ?? null,
    created_at: row.created_at ? new Date(row.created_at).toISOString() : null,
    updated_at: row.updated_at ? new Date(row.updated_at).toISOString() : null,
  };
}

async function getUserRoles(client: PoolClient, southAfricanId: string): Promise<string[]> {
  const rolesResult = await client.query(
    `
      SELECT r.name
      FROM user_roles ur
      INNER JOIN roles r ON r.role_id = ur.role_id
      WHERE ur.south_african_id = $1
      ORDER BY r.name ASC
    `,
    [southAfricanId]
  );

  return rolesResult.rows.map((row) => row.name as string);
}

async function logAudit(
  client: PoolClient,
  southAfricanId: string,
  action: string,
  req: Request,
  details: Record<string, unknown> = {}
): Promise<void> {
  await client.query(
    `
      INSERT INTO audit_logs (south_african_id, action, details)
      VALUES ($1, $2, $3::jsonb)
    `,
    [
      southAfricanId,
      action,
      JSON.stringify({
        ip: req.ip || null,
        userAgent: req.get("user-agent") || null,
        ...details,
      }),
    ]
  );
}

function signAccessToken(southAfricanId: string, roles: string[]): string {
  const accessSecret = getRequiredEnv("ACCESS_TOKEN_SECRET");
  return jwt.sign({ sub: southAfricanId, roles, type: "access" }, accessSecret, {
    expiresIn: ACCESS_TOKEN_TTL,
  });
}

function signRefreshToken(southAfricanId: string, roles: string[]): string {
  const refreshSecret = getRequiredEnv("REFRESH_TOKEN_SECRET");
  return jwt.sign({ sub: southAfricanId, roles, type: "refresh" }, refreshSecret, {
    expiresIn: REFRESH_TOKEN_TTL,
  });
}

function verifyRefreshToken(token: string): JwtPayload {
  const refreshSecret = getRequiredEnv("REFRESH_TOKEN_SECRET");
  const decoded = jwt.verify(token, refreshSecret);

  if (typeof decoded === "string" || !decoded.sub || decoded.type !== "refresh") {
    throw new Error("Invalid refresh token payload");
  }

  return decoded as JwtPayload;
}

export const getUsers = async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `
        SELECT south_african_id, first_name, last_name, email, phone_number, home_address, status, created_at, updated_at
        FROM users
        ORDER BY created_at DESC
      `
    );

    return res.status(200).json(result.rows.map(toPublicUser));
  } catch (error) {
    console.error("GET /api/users failed:", error);
    return res.status(500).json({ error: "Failed to fetch users" });
  }
};

export const register = async (req: Request, res: Response) => {
  const isProduction = process.env.NODE_ENV === "production";
  const southAfricanId = sanitizeText(req.body?.south_african_id);
  const firstName = sanitizeText(req.body?.first_name);
  const lastName = sanitizeText(req.body?.last_name);
  const email = sanitizeText(req.body?.email)?.toLowerCase() || null;
  const password = typeof req.body?.password === "string" ? req.body.password : null;
  const phoneNumber = normalizePhone(req.body?.phone_number);
  const homeAddress = sanitizeText(req.body?.home_address);

  if (!southAfricanId || !firstName || !lastName || !email || !password) {
    return res.status(400).json({
      error:
        "south_african_id, first_name, last_name, email and password are required",
    });
  }

  if (!isValidSouthAfricanId(southAfricanId)) {
    return res.status(400).json({ error: "Invalid south_african_id format" });
  }

  if (!isValidName(firstName) || !isValidName(lastName)) {
    return res.status(400).json({ error: "Invalid first_name or last_name" });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "Invalid email format" });
  }

  if (!isStrongPassword(password)) {
    return res.status(400).json({
      error:
        "Password must be 8-72 chars and include uppercase, lowercase, number and symbol",
    });
  }

  if (phoneNumber && !isValidPhoneNumber(phoneNumber)) {
    return res.status(400).json({ error: "Invalid phone_number format" });
  }

  const rateLimitKey = getRateLimitKey(req, "register", email);
  if (consumeRateLimit(rateLimitKey, 10, 15 * 60 * 1000)) {
    return res.status(429).json({ error: "Too many registration attempts" });
  }

  const client = await pool.connect();

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const otp = generateOtp();
    const otpHash = await bcrypt.hash(otp, 10);

    await client.query("BEGIN");

    const userResult = await client.query(
      `
        INSERT INTO users (
          south_african_id,
          password_hash,
          first_name,
          last_name,
          email,
          phone_number,
          home_address,
          status
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
        RETURNING south_african_id, first_name, last_name, email, phone_number, home_address, status, created_at, updated_at
      `,
      [
        southAfricanId,
        passwordHash,
        firstName,
        lastName,
        email,
        phoneNumber,
        homeAddress,
        "pending_otp",
      ]
    );

    const roleResult = await client.query(
      `SELECT role_id FROM roles WHERE name = $1 LIMIT 1`,
      ["Resident"]
    );

    if (roleResult.rowCount === 0) {
      throw new Error("Default role Resident is missing in roles table");
    }

    await client.query(
      `
        INSERT INTO user_roles (south_african_id, role_id)
        VALUES ($1, $2)
      `,
      [southAfricanId, roleResult.rows[0].role_id]
    );

    await client.query(
      `
        INSERT INTO auth_otps (south_african_id, otp_hash, purpose, expires_at, is_used)
        VALUES ($1, $2, $3, NOW() + INTERVAL '10 minutes', FALSE)
      `,
      [southAfricanId, otpHash, OTP_PURPOSE_VERIFY_REGISTRATION]
    );

    await logAudit(client, southAfricanId, "USER_REGISTERED", req, { email });

    await client.query("COMMIT");

    const emailResult = await sendOtpEmail(email, otp, 10);

    if (!emailResult.sent) {
      if (emailResult.reason === "not_configured") {
        if (isProduction) {
          return res.status(500).json({ error: "Email provider not configured" });
        }

        console.warn(
          "OTP email provider not configured. Set POSTMARK_API_TOKEN and POSTMARK_FROM_EMAIL."
        );
      } else {
        return res.status(502).json({ error: "Failed to send OTP email" });
      }
    }

    const response: Record<string, unknown> = {
      message: "User registered successfully. OTP verification is required.",
      user: toPublicUser(userResult.rows[0]),
    };

    if (!isProduction) {
      response.demoOtp = otp;
    }

    return res.status(201).json(response);
  } catch (error: any) {
    await client.query("ROLLBACK");

    if (error?.code === "23505") {
      return res.status(409).json({ error: "User already exists" });
    }

    console.error("POST /api/users/register failed:", error);
    return res.status(500).json({ error: "Registration failed" });
  } finally {
    client.release();
  }
};

export const verifyOtp = async (req: Request, res: Response) => {
  const southAfricanId = sanitizeText(req.body?.south_african_id);
  const otp = sanitizeText(req.body?.otp);

  if (!southAfricanId || !otp) {
    return res.status(400).json({ error: "south_african_id and otp are required" });
  }

  if (!isValidSouthAfricanId(southAfricanId)) {
    return res.status(400).json({ error: "Invalid south_african_id format" });
  }

  if (!/^\d{6}$/.test(otp)) {
    return res.status(400).json({ error: "OTP must be a 6-digit code" });
  }

  const rateLimitKey = getRateLimitKey(req, "verify-otp", southAfricanId);
  if (consumeRateLimit(rateLimitKey, 12, 15 * 60 * 1000)) {
    return res.status(429).json({ error: "Too many OTP verification attempts" });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const userResult = await client.query(
      `SELECT south_african_id FROM users WHERE south_african_id = $1 LIMIT 1`,
      [southAfricanId]
    );

    if (userResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "User not found" });
    }

    const otpResult = await client.query(
      `
        SELECT auth_id, otp_hash, expires_at
        FROM auth_otps
        WHERE south_african_id = $1
          AND purpose = $2
          AND is_used = FALSE
        ORDER BY created_at DESC
        LIMIT 1
        FOR UPDATE
      `,
      [southAfricanId, OTP_PURPOSE_VERIFY_REGISTRATION]
    );

    if (otpResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(400).json({ error: "No active OTP found" });
    }

    const otpRow = otpResult.rows[0];
    if (Date.now() > new Date(otpRow.expires_at).getTime()) {
      await client.query(`UPDATE auth_otps SET is_used = TRUE WHERE auth_id = $1`, [
        otpRow.auth_id,
      ]);
      await client.query("COMMIT");
      return res.status(400).json({ error: "OTP has expired" });
    }

    const otpValid = await bcrypt.compare(otp, otpRow.otp_hash);
    if (!otpValid) {
      await client.query("ROLLBACK");
      return res.status(400).json({ error: "Invalid OTP" });
    }

    await client.query(`UPDATE auth_otps SET is_used = TRUE WHERE auth_id = $1`, [
      otpRow.auth_id,
    ]);

    await client.query(
      `
        UPDATE users
        SET status = 'active', updated_at = NOW()
        WHERE south_african_id = $1
      `,
      [southAfricanId]
    );

    await logAudit(client, southAfricanId, "USER_OTP_VERIFIED", req);
    await client.query("COMMIT");

    return res.status(200).json({ message: "OTP verified successfully" });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("POST /api/users/verify-otp failed:", error);
    return res.status(500).json({ error: "OTP verification failed" });
  } finally {
    client.release();
  }
};

export const login = async (req: Request, res: Response) => {
  const email = sanitizeText(req.body?.email)?.toLowerCase() || null;
  const password = typeof req.body?.password === "string" ? req.body.password : null;

  if (!email || !password) {
    return res.status(400).json({ error: "email and password are required" });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "Invalid email format" });
  }

  const rateLimitKey = getRateLimitKey(req, "login", email);
  if (consumeRateLimit(rateLimitKey, 10, 15 * 60 * 1000)) {
    return res.status(429).json({ error: "Too many login attempts" });
  }

  const client = await pool.connect();

  try {
    const userResult = await client.query(
      `
        SELECT south_african_id, password_hash, first_name, last_name, email, phone_number, home_address, status, created_at, updated_at
        FROM users
        WHERE email = $1
        LIMIT 1
      `,
      [email]
    );

    if (userResult.rowCount === 0) {
      await bcrypt.compare(password, DUMMY_PASSWORD_HASH);
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const user = userResult.rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    if (user.status === "pending_otp") {
      return res.status(403).json({ error: "OTP_REQUIRED" });
    }

    if (user.status !== "active") {
      return res.status(403).json({ error: "ACCOUNT_INACTIVE" });
    }

    const roles = await getUserRoles(client, user.south_african_id);
    const accessToken = signAccessToken(user.south_african_id, roles);
    const refreshToken = signRefreshToken(user.south_african_id, roles);

    await client.query("BEGIN");

    await client.query(
      `
        UPDATE users
        SET refresh_token = $1, updated_at = NOW()
        WHERE south_african_id = $2
      `,
      [refreshToken, user.south_african_id]
    );

    await logAudit(client, user.south_african_id, "USER_LOGIN", req, {
      email,
      roles,
    });

    await client.query("COMMIT");

    return res.status(200).json({
      accessToken,
      refreshToken,
      user: toPublicUser(user),
      roles,
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("POST /api/users/login failed:", error);
    return res.status(500).json({ error: "Login failed" });
  } finally {
    client.release();
  }
};

export const newToken = async (req: Request, res: Response) => {
  const refreshToken = sanitizeText(req.body?.refreshToken);

  if (!refreshToken) {
    return res.status(400).json({ error: "refreshToken is required" });
  }

  let decoded: JwtPayload;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch (_error) {
    return res.status(401).json({ error: "Invalid or expired refresh token" });
  }

  const southAfricanId = String(decoded.sub);
  const client = await pool.connect();

  try {
    const userResult = await client.query(
      `
        SELECT south_african_id, refresh_token, status
        FROM users
        WHERE south_african_id = $1
        LIMIT 1
      `,
      [southAfricanId]
    );

    if (userResult.rowCount === 0) {
      return res.status(401).json({ error: "Invalid refresh token" });
    }

    const user = userResult.rows[0];
    if (user.status !== "active") {
      return res.status(403).json({ error: "ACCOUNT_INACTIVE" });
    }

    if (!user.refresh_token || user.refresh_token !== refreshToken) {
      return res.status(401).json({ error: "Invalid refresh token" });
    }

    const roles = await getUserRoles(client, southAfricanId);
    const accessToken = signAccessToken(southAfricanId, roles);

    return res.status(200).json({ accessToken });
  } catch (error) {
    console.error("POST /api/users/new-token failed:", error);
    return res.status(500).json({ error: "Token refresh failed" });
  } finally {
    client.release();
  }
};

export const logout = async (req: Request, res: Response) => {
  const refreshToken = sanitizeText(req.body?.refreshToken);

  if (!refreshToken) {
    return res.status(400).json({ error: "refreshToken is required" });
  }

  let decoded: JwtPayload;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch (_error) {
    return res.status(401).json({ error: "Invalid or expired refresh token" });
  }

  const southAfricanId = String(decoded.sub);
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const updateResult = await client.query(
      `
        UPDATE users
        SET refresh_token = NULL, updated_at = NOW()
        WHERE south_african_id = $1
          AND refresh_token = $2
      `,
      [southAfricanId, refreshToken]
    );

    if (updateResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(401).json({ error: "Invalid refresh token" });
    }

    await logAudit(client, southAfricanId, "USER_LOGOUT", req);
    await client.query("COMMIT");
    return res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("DELETE /api/users/logout failed:", error);
    return res.status(500).json({ error: "Logout failed" });
  } finally {
    client.release();
  }
};

router.get("/", getUsers);
router.post("/register", register);
router.post("/verify-otp", verifyOtp);
router.post("/login", login);
router.post("/new-token", newToken);
router.delete("/logout", logout);

export default router;
