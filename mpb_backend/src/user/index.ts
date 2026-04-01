//env paths rerouted
import dotenv from "dotenv";
import path from 'path';
dotenv.config({ path: path.resolve(__dirname, '../../.env.local') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });


import { Router, Request, Response, NextFunction } from "express";
import bcrypt from "bcrypt";
import jwt, { JwtPayload } from "jsonwebtoken";
import { Prisma } from "../generatedPrisma/client";
import { prisma } from "../prisma";
import { authenticateAccessToken, AuthenticatedRequest } from "./auth";
import { sendEmail } from "./sendEmail";
import { generateEmailHTML, generateEmailText } from './emailTemplate';
import { getUserActivityHistory } from "./ActivityHandlers";

const router = Router();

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

type UserPublicRecord = {
  south_african_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string | null;
  home_address: string | null;
  status: string | null;
  created_at: Date | null;
  updated_at: Date | null;
};

type AdminUserListItem = {
  south_african_id: string;
  first_name: string;
  last_name: string;
  email: string;
  roles: string[];
  account_status: string | null;
  created_at: string | null;
  last_login_at: string | null;
};

type AdminUpdateResult = {
  message: string;
  user: {
    south_african_id: string;
    first_name: string;
    last_name: string;
    email: string;
    roles?: string[];
    account_status?: string | null;
    updated_at: string | null;
  };
};

class InvalidRefreshTokenError extends Error { }
class AdminAuthorizationError extends Error {
  statusCode: 401 | 403;
  constructor(statusCode: 401 | 403, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

type RoleLookupClient = {
  userRole: {
    findMany: typeof prisma.userRole.findMany;
  };
};

export const rateLimitStore = new Map<string, RateLimitRecord>();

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

function toPublicUser(row: UserPublicRecord): PublicUser {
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

async function getUserRoles(
  client: RoleLookupClient,
  southAfricanId: string
): Promise<string[]> {
  const roles = await client.userRole.findMany({
    where: { south_african_id: southAfricanId },
    include: { role: true },
    orderBy: { role: { name: "asc" } },
  });

  return roles.map((entry) => entry.role.name);
}

async function logAudit(
  tx: Prisma.TransactionClient,
  southAfricanId: string,
  action: string,
  req: Request,
  details: Record<string, unknown> = {}
): Promise<void> {
  await tx.auditLog.create({
    data: {
      south_african_id: southAfricanId,
      action,
      details: {
        ip: req.ip || null,
        userAgent: req.get("user-agent") || null,
        ...details,
      } as Prisma.InputJsonValue,
    },
  });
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

function getAccessTokenFromRequest(req: Request): string | null {
  const authHeader = req.get("authorization");
  if (typeof authHeader === "string" && /^Bearer\s+/i.test(authHeader)) {
    const bearerToken = authHeader.replace(/^Bearer\s+/i, "").trim();
    return bearerToken.length > 0 ? bearerToken : null;
  }

  return sanitizeText(req.body?.access_token);
}

async function verifyAdminAccess(req: Request): Promise<{ southAfricanId: string; roles: string[] }> {
  const token = getAccessTokenFromRequest(req);
  if (!token) {
    throw new AdminAuthorizationError(401, "Unauthorized");
  }

  const accessSecret = getRequiredEnv("ACCESS_TOKEN_SECRET");
  const decoded = jwt.verify(token, accessSecret);

  if (typeof decoded === "string" || !decoded.sub || decoded.type !== "access") {
    throw new AdminAuthorizationError(401, "Unauthorized");
  }

  const southAfricanId = String(decoded.sub);
  const user = await prisma.user.findUnique({
    where: { south_african_id: southAfricanId },
    select: { south_african_id: true, status: true },
  });

  if (!user) {
    throw new AdminAuthorizationError(401, "Unauthorized");
  }

  if (user.status !== "active") {
    throw new AdminAuthorizationError(403, "Forbidden");
  }

  const roles = await getUserRoles(prisma, southAfricanId);
  const isAdmin = roles.some((role) => role.toLowerCase() === "admin");
  if (!isAdmin) {
    throw new AdminAuthorizationError(403, "Forbidden");
  }

  return { southAfricanId, roles };
}

function handleAdminAuthorizationError(error: unknown, res: Response): boolean {
  if (error instanceof jwt.TokenExpiredError) {
    res.status(401).json({ error: "Unauthorized" });
    return true;
  }

  if (error instanceof jwt.JsonWebTokenError) {
    res.status(401).json({ error: "Unauthorized" });
    return true;
  }

  if (error instanceof AdminAuthorizationError) {
    res.status(error.statusCode).json({ error: error.message });
    return true;
  }

  return false;
}

export const getUsers = async (req: Request, res: Response) => {
  try {
    await verifyAdminAccess(req);

    const users = await prisma.user.findMany({
      select: {
        south_african_id: true,
        first_name: true,
        last_name: true,
        email: true,
        phone_number: true,
        home_address: true,
        status: true,
        created_at: true,
        updated_at: true,
      },
      orderBy: { created_at: "desc" },
    });

    return res.status(200).json(users.map(toPublicUser));
  } catch (error) {
    if (handleAdminAuthorizationError(error, res)) {
      return;
    }

    console.error("GET /api/users failed:", error);
    return res.status(500).json({ error: "Failed to fetch users" });
  }
};

/**
 * Admin endpoint: list users for admin management views.
 * Auth:
 * - Requires valid access token (Bearer token preferred).
 * - Requires authenticated user with Admin role from server-side DB lookup.
 * Responses:
 * - 200: { users: AdminUserListItem[] }
 * - 401: Unauthorized (missing/invalid/expired token)
 * - 403: Forbidden (authenticated but not allowed)
 */
export const getAdminUsers = async (req: Request, res: Response) => {
  try {
    await verifyAdminAccess(req);

    const users = await prisma.user.findMany({
      select: {
        south_african_id: true,
        first_name: true,
        last_name: true,
        email: true,
        status: true,
        created_at: true,
        user_roles: {
          select: {
            role: {
              select: {
                name: true,
              },
            },
          },
          orderBy: {
            role: {
              name: "asc",
            },
          },
        },
        audit_logs: {
          where: {
            action: "USER_LOGIN",
          },
          select: {
            created_at: true,
          },
          orderBy: {
            created_at: "desc",
          },
          take: 1,
        },
      },
      orderBy: {
        created_at: "desc",
      },
    });

    const responseUsers: AdminUserListItem[] = users.map((user) => ({
      south_african_id: user.south_african_id,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      roles: user.user_roles.map((entry) => entry.role.name),
      account_status: user.status ?? null,
      created_at: user.created_at ? user.created_at.toISOString() : null,
      last_login_at: user.audit_logs[0]?.created_at
        ? user.audit_logs[0].created_at.toISOString()
        : null,
    }));

    return res.status(200).json({ users: responseUsers });
  } catch (error) {
    if (handleAdminAuthorizationError(error, res)) {
      return;
    }

    console.error("GET /api/users/admin/list failed:", error);
    return res.status(500).json({ error: "Failed to fetch admin users" });
  }
};

/**
 * Admin endpoint: replace a target user's role assignment.
 * Auth:
 * - Admin-only, validated server-side via verifyAdminAccess.
 * Request:
 * - params.southAfricanId: target user id (13 digits)
 * - body.role: role name (must exist in roles table)
 * Responses:
 * - 200: AdminUpdateResult
 * - 400/401/403/404 for validation/auth/not-found cases
 */
export const updateUserRoleAsAdmin = async (req: Request, res: Response) => {
  const targetSouthAfricanId = sanitizeText(req.params?.southAfricanId);
  const requestedRole = sanitizeText(req.body?.role);

  if (!targetSouthAfricanId || !isValidSouthAfricanId(targetSouthAfricanId)) {
    return res.status(400).json({ error: "Invalid south_african_id format" });
  }

  if (!requestedRole) {
    return res.status(400).json({ error: "role is required" });
  }

  try {
    const { southAfricanId: actorSouthAfricanId } = await verifyAdminAccess(req);

    if (actorSouthAfricanId === targetSouthAfricanId) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const result = await prisma.$transaction(async (tx) => {
      const targetUser = await tx.user.findUnique({
        where: { south_african_id: targetSouthAfricanId },
        select: {
          south_african_id: true,
          first_name: true,
          last_name: true,
          email: true,
          updated_at: true,
        },
      });

      if (!targetUser) {
        return null;
      }

      const role = await tx.role.findFirst({
        where: {
          name: {
            equals: requestedRole,
            mode: "insensitive",
          },
        },
        select: { role_id: true, name: true },
      });

      if (!role) {
        throw new Error("INVALID_ROLE");
      }

      await tx.userRole.deleteMany({
        where: { south_african_id: targetSouthAfricanId },
      });

      await tx.userRole.create({
        data: {
          south_african_id: targetSouthAfricanId,
          role_id: role.role_id,
        },
      });

      const touchedUser = await tx.user.update({
        where: { south_african_id: targetSouthAfricanId },
        data: { updated_at: new Date() },
        select: { updated_at: true },
      });

      await logAudit(tx, actorSouthAfricanId, "ADMIN_USER_ROLE_CHANGED", req, {
        targetSouthAfricanId,
        assignedRole: role.name,
      });

      const refreshedRoles = await tx.userRole.findMany({
        where: { south_african_id: targetSouthAfricanId },
        include: { role: true },
        orderBy: { role: { name: "asc" } },
      });

      const response: AdminUpdateResult = {
        message: "User role updated successfully",
        user: {
          south_african_id: targetUser.south_african_id,
          first_name: targetUser.first_name,
          last_name: targetUser.last_name,
          email: targetUser.email,
          roles: refreshedRoles.map((entry) => entry.role.name),
          updated_at: touchedUser.updated_at ? touchedUser.updated_at.toISOString() : null,
        },
      };

      return response;
    });

    if (!result) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.status(200).json(result);
  } catch (error) {
    if (handleAdminAuthorizationError(error, res)) {
      return;
    }

    if (error instanceof Error && error.message === "INVALID_ROLE") {
      return res.status(400).json({ error: "Invalid role" });
    }

    console.error("PATCH /api/users/admin/:southAfricanId/role failed:", error);
    return res.status(500).json({ error: "Failed to update user role" });
  }
};

/**
 * Admin endpoint: update a target user's account status.
 * Auth:
 * - Admin-only, validated server-side via verifyAdminAccess.
 * Request:
 * - params.southAfricanId: target user id (13 digits)
 * - body.status: "active" | "suspended"
 * Responses:
 * - 200: AdminUpdateResult
 * - 400/401/403/404 for validation/auth/not-found cases
 */
export const updateUserStatusAsAdmin = async (req: Request, res: Response) => {
  const targetSouthAfricanId = sanitizeText(req.params?.southAfricanId);
  const requestedStatusRaw = sanitizeText(req.body?.status);
  const requestedStatus = requestedStatusRaw ? requestedStatusRaw.toLowerCase() : null;
  const allowedStatuses = new Set(["active", "suspended"]);

  if (!targetSouthAfricanId || !isValidSouthAfricanId(targetSouthAfricanId)) {
    return res.status(400).json({ error: "Invalid south_african_id format" });
  }

  if (!requestedStatus || !allowedStatuses.has(requestedStatus)) {
    return res.status(400).json({ error: "Invalid status value" });
  }

  try {
    const { southAfricanId: actorSouthAfricanId } = await verifyAdminAccess(req);

    if (actorSouthAfricanId === targetSouthAfricanId) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const updatedUser = await prisma.$transaction(async (tx) => {
      const targetUser = await tx.user.findUnique({
        where: { south_african_id: targetSouthAfricanId },
        select: {
          south_african_id: true,
          first_name: true,
          last_name: true,
          email: true,
        },
      });

      if (!targetUser) {
        return null;
      }

      const user = await tx.user.update({
        where: { south_african_id: targetSouthAfricanId },
        data: {
          status: requestedStatus,
          updated_at: new Date(),
        },
        select: {
          south_african_id: true,
          first_name: true,
          last_name: true,
          email: true,
          status: true,
          updated_at: true,
        },
      });

      await logAudit(tx, actorSouthAfricanId, "ADMIN_USER_STATUS_CHANGED", req, {
        targetSouthAfricanId,
        status: requestedStatus,
      });

      const response: AdminUpdateResult = {
        message: "User status updated successfully",
        user: {
          south_african_id: user.south_african_id,
          first_name: user.first_name,
          last_name: user.last_name,
          email: user.email,
          account_status: user.status ?? null,
          updated_at: user.updated_at ? user.updated_at.toISOString() : null,
        },
      };

      return response;
    });

    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.status(200).json(updatedUser);
  } catch (error) {
    if (handleAdminAuthorizationError(error, res)) {
      return;
    }

    console.error("PATCH /api/users/admin/:southAfricanId/status failed:", error);
    return res.status(500).json({ error: "Failed to update user status" });
  }
};

export const register = async (req: Request, res: Response) => {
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

  try {
    const passwordHash = await bcrypt.hash(password, 12);

    const createdUser = await prisma.$transaction(async (tx) => {
      const residentRole = await tx.role.findFirst({
        where: { name: "Resident" },
        select: { role_id: true },
      });

      if (!residentRole) {
        throw new Error("Default role Resident is missing in roles table");
      }

      const user = await tx.user.create({
        data: {
          south_african_id: southAfricanId,
          password_hash: passwordHash,
          first_name: firstName,
          last_name: lastName,
          email,
          phone_number: phoneNumber,
          home_address: homeAddress,
          status: "active",
        },
        select: {
          south_african_id: true,
          first_name: true,
          last_name: true,
          email: true,
          phone_number: true,
          home_address: true,
          status: true,
          created_at: true,
          updated_at: true,
        },
      });

      await tx.userRole.create({
        data: {
          south_african_id: southAfricanId,
          role_id: residentRole.role_id,
        },
      });

      await logAudit(tx, southAfricanId, "USER_REGISTERED", req, { email });

      return user;
    });

    try {
      // Generate OTP (6 digits)
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      
      // Hash the OTP before storing
      const otpHash = await bcrypt.hash(otp, 10);
      
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

      // Store OTP in database
      await prisma.authOtp.create({
        data: {
          south_african_id: southAfricanId,
          otp_hash: otpHash,
          purpose: "REGISTRATION",
          expires_at: expiresAt,
          is_used: false,
        },
      });

      // Send email with OTP EmailTemplate
      await sendEmail({
        to: email,
        subject: "Welcome! Verify your email",
        html: generateEmailHTML({ firstName, otp, purpose: 'registration' }),
        text: generateEmailText({ firstName, otp, purpose: 'registration' }),
      });
      
      console.log(`✅ OTP sent to ${email} for registration verification`);
    } catch (otpError) {
      // Log OTP error but don't fail the registration
      console.error(`⚠️ Failed to send OTP to ${email} after registration:`, otpError);
    }

    const response: Record<string, unknown> = {
      message: "User registered successfully.",
      user: toPublicUser(createdUser),
    };

    return res.status(201).json(response);
  } catch (error: unknown) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return res.status(409).json({ error: "User already exists" });
    }

    console.error("POST /api/users/register failed:", error);
    return res.status(500).json({ error: "Registration failed" });
  }
};

export const verifyOtp = async (req: Request, res: Response) => {
  const { email, otp, type = "LOGIN" } = req.body;
  const sanitizedEmail = sanitizeText(email)?.toLowerCase() || null;
  const sanitizedOtp = sanitizeText(otp);
  const purpose = sanitizeText(type)?.toUpperCase() || "LOGIN";

  if (!sanitizedEmail || !sanitizedOtp) {
    return res.status(400).json({ error: "email and otp are required" });
  }

  if (!isValidEmail(sanitizedEmail)) {
    return res.status(400).json({ error: "Invalid email format" });
  }

  const validPurposes = ["LOGIN", "REGISTRATION"];
  if (!validPurposes.includes(purpose)) {
    return res.status(400).json({ error: "Invalid verification type" });
  }

  const rateLimitKey = getRateLimitKey(req, "verify-otp", sanitizedEmail);
  if (consumeRateLimit(rateLimitKey, 5, 15 * 60 * 1000)) {
    return res.status(429).json({ error: "Too many verification attempts" });
  }

  try {
    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: sanitizedEmail },
      select: {
        south_african_id: true,
        first_name: true,
        last_name: true,
        email: true,
        phone_number: true,
        home_address: true,
        status: true,
        created_at: true,
        updated_at: true,
      },
    });

    if (!user) {
      return res.status(401).json({ error: "Invalid or expired OTP" });
    }

    if (user.status !== "active") {
      return res.status(403).json({ error: "ACCOUNT_INACTIVE" });
    }

    // Find the OTP record with the specified purpose
    const otpRecord = await prisma.authOtp.findFirst({
      where: {
        south_african_id: user.south_african_id,
        purpose: purpose,
        is_used: false,
        expires_at: {
          gt: new Date(),
        },
      },
      orderBy: {
        created_at: "desc", // Get most recent one
      },
    });

    if (!otpRecord) {
      return res.status(401).json({ error: "Invalid or expired OTP" });
    }

    // Verify the OTP against the hash
    const isValidOtp = await bcrypt.compare(sanitizedOtp, otpRecord.otp_hash);
    
    if (!isValidOtp) {
      return res.status(401).json({ error: "Invalid OTP" });
    }

    // Mark OTP as used
    await prisma.authOtp.update({
      where: { auth_id: otpRecord.auth_id },
      data: { is_used: true },
    });

    // Get user roles and generate tokens
    const roles = await getUserRoles(prisma, user.south_african_id);
    const accessToken = signAccessToken(user.south_african_id, roles);
    const refreshToken = signRefreshToken(user.south_african_id, roles);

    // Update user's refresh token
    await prisma.user.update({
      where: { south_african_id: user.south_african_id },
      data: {
        refresh_token: refreshToken,
        updated_at: new Date(),
      },
    });

    // Log the appropriate audit action based on purpose
    const auditAction = purpose === "REGISTRATION" ? "USER_REGISTERED_AND_VERIFIED" : "USER_LOGIN_VIA_OTP";
    await logAudit(prisma, user.south_african_id, auditAction, req, {
      email: sanitizedEmail,
      roles,
      purpose,
    });

    return res.status(200).json({
      accessToken,
      refreshToken,
      user: toPublicUser(user),
      roles,
    });
  } catch (error) {
    console.error("POST /api/users/verify-otp failed:", error);
    return res.status(500).json({ error: "OTP verification failed" });
  }
};


export const requestOtp = async (req: Request, res: Response) => {
  const { email, type = "LOGIN" } = req.body;
  const purpose = sanitizeText(type)?.toUpperCase() || "LOGIN";

  if (!email) {
    return res.status(400).json({ error: "email is required" });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "Invalid email format" });
  }

  const validPurposes = ["LOGIN", "REGISTRATION"];
  if (!validPurposes.includes(purpose)) {
    return res.status(400).json({ error: "Invalid verification type" });
  }

  const rateLimitKey = getRateLimitKey(req, "request-otp", email);
  if (consumeRateLimit(rateLimitKey, 3, 15 * 60 * 1000)) {
    return res.status(429).json({ error: "Too many OTP requests" });
  }

  try {
    // Find the user by email
    const user = await prisma.user.findUnique({
      where: { email },
      select: { 
        south_african_id: true,
        first_name: true 
      },
    });

    if (!user) {
      return res.status(200).json({ 
        message: "If an account exists with this email, an OTP will be sent",
        expiresIn: 300
      });
    }

    await prisma.authOtp.deleteMany({
      where: {
        south_african_id: user.south_african_id,
        is_used: false,
        expires_at: {
          gt: new Date(),
        },
      },
    });

    // Generate OTP (6 digits)
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Hash the OTP before storing (for security)
    const otpHash = await bcrypt.hash(otp, 10);
    
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    // Store OTP in database
    await prisma.authOtp.create({
      data: {
        south_african_id: user.south_african_id,
        otp_hash: otpHash,
        purpose: purpose,
        expires_at: expiresAt,
        is_used: false,
      },
    });

    // Send email with OTP EmailTemplate
    await sendEmail({
      to: email,
      subject: purpose == "LOGIN" ? "Login verification" : "Registration verification",
      html: generateEmailHTML({ firstName: user.first_name, otp, purpose: purpose == "LOGIN" ? "login" : "registration" }),
      text: generateEmailText({ firstName: user.first_name, otp, purpose: purpose == "LOGIN" ? "login" : "registration" }),
    });

    return res.status(200).json({ 
      message: "OTP sent successfully",
      expiresIn: 300
    });
  } catch (error) {
    console.error("POST /api/users/request-otp failed:", error);
    return res.status(500).json({ error: "Failed to send OTP" });
  }
};

export const login = async (req: Request, res: Response) => {
  const email = sanitizeText(req.body?.email)?.toLowerCase() || null;
  const password = typeof req.body?.password === "string" ? req.body.password : null;
  //recaptcha
  const recaptchaToken = sanitizeText(req.body?.recaptchaToken);

  if (!email || !password) {
    return res.status(400).json({ error: "email and password are required" });
  }

const isRecaptchaEnabled = process.env.ENABLE_RECAPTCHA !== "false";
if(isRecaptchaEnabled)
  {
    const secretKey = process.env.RECAPTCHA_SECRET_KEY;

    if(!recaptchaToken || !secretKey) {
      return res.status(400).json({ error: "Security verification incomplete." });
  }

    try {
      const verifyUrl = `https://www.google.com/recaptcha/api/siteverify`;
      const googleResponse = await fetch(verifyUrl, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          secret: secretKey,
          response: recaptchaToken,

        }),
      });

      const googleData = await googleResponse.json();

      if (!googleData.success) {
        return res.status(401).json({ error: "reCAPTCHA verification failed. Please try again." });
      }

    } catch (error) {
      console.error("reCAPTCHA Service Error:", error);
      return res.status(500).json({ error: "Security check service unavailable" });
    }
  }

   if (!isValidEmail(email)) {
    return res.status(400).json({ error: "Invalid email format" });
  }

  const rateLimitKey = getRateLimitKey(req, "login", email);
  if (consumeRateLimit(rateLimitKey, 10, 15 * 60 * 1000)) {
    return res.status(429).json({ error: "Too many login attempts" });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        south_african_id: true,
        password_hash: true,
        first_name: true,
        last_name: true,
        email: true,
        phone_number: true,
        home_address: true,
        status: true,
        created_at: true,
        updated_at: true,
      },
    });

    if (!user) {
      await bcrypt.compare(password, DUMMY_PASSWORD_HASH);
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    if (user.status !== "active") {
      return res.status(403).json({ error: "ACCOUNT_INACTIVE" });
    }

    const roles = await getUserRoles(prisma, user.south_african_id);
    const accessToken = signAccessToken(user.south_african_id, roles);
    const refreshToken = signRefreshToken(user.south_african_id, roles);

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { south_african_id: user.south_african_id },
        data: {
          refresh_token: refreshToken,
          updated_at: new Date(),
        },
      });

      await logAudit(tx, user.south_african_id, "USER_LOGIN", req, {
        email,
        roles,
      });
    });

    return res.status(200).json({
      accessToken,
      refreshToken,
      user: toPublicUser(user),
      roles,
    });
  } catch (error) {
    console.error("POST /api/users/login failed:", error);
    return res.status(500).json({ error: "Login failed" });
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

  try {
    const user = await prisma.user.findUnique({
      where: { south_african_id: southAfricanId },
      select: {
        south_african_id: true,
        refresh_token: true,
        status: true,
      },
    });

    if (!user) {
      return res.status(401).json({ error: "Invalid refresh token" });
    }

    if (user.status !== "active") {
      return res.status(403).json({ error: "ACCOUNT_INACTIVE" });
    }

    if (!user.refresh_token || user.refresh_token !== refreshToken) {
      return res.status(401).json({ error: "Invalid refresh token" });
    }

    const roles = await getUserRoles(prisma, southAfricanId);
    const accessToken = signAccessToken(southAfricanId, roles);

    return res.status(200).json({ accessToken });
  } catch (error) {
    console.error("POST /api/users/new-token failed:", error);
    return res.status(500).json({ error: "Token refresh failed" });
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

  try {
    await prisma.$transaction(async (tx) => {
      const updateResult = await tx.user.updateMany({
        where: {
          south_african_id: southAfricanId,
          refresh_token: refreshToken,
        },
        data: {
          refresh_token: null,
          updated_at: new Date(),
        },
      });

      if (updateResult.count === 0) {
        throw new InvalidRefreshTokenError("Invalid refresh token");
      }

      await logAudit(tx, southAfricanId, "USER_LOGOUT", req);
    });

    return res.status(200).json({ message: "Logged out successfully" });
  } catch (error: unknown) {
    if (error instanceof InvalidRefreshTokenError) {
      return res.status(401).json({ error: "Invalid refresh token" });
    }

    console.error("DELETE /api/users/logout failed:", error);
    return res.status(500).json({ error: "Logout failed" });
  }
};

//this method should be called on load when the user enters their profile page.

export const getProfile = async (req: Request, res: Response) => {
  try {
    const auth = (req as any).auth;
    if (!auth) {
      return res.status(401).json({ error: "Missing or invalid Authorization header" });
    }

    const southAfricanId = auth.userId;

    const user = await prisma.user.findUnique({
      where: { south_african_id: southAfricanId },
      select: {
        first_name: true,
        last_name: true,
        email: true,
        phone_number: true,
        home_address: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User with these credentials not found" });
    }

    return res.status(200).json(user);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return res.status(404).json({ error: "User with these credentials not found" });
    }

    console.error("GET /api/users/profile failed:", error);
    return res.status(500).json({ error: "Failed to retrieve profile" });
  }
};


//This method should be called when the user submits changes to their profile on the profile page.

export const verifyId = async (req: Request, res: Response) => {
  const southAfricanId = sanitizeText(req.body?.south_african_id);

  if (!southAfricanId) {
    return res.status(400).json({ error: "south_african_id is required" });
  }

  if (!isValidSouthAfricanId(southAfricanId)) {
    return res.status(400).json({ error: "Invalid south_african_id format" });
  }

  const rateLimitKey = getRateLimitKey(req, "verify-id", southAfricanId);
  if (consumeRateLimit(rateLimitKey, 10, 15 * 60 * 1000)) {
    return res.status(429).json({ error: "Too many requests" });
  }

  try {
    //assigned to user variable to check if the ID exists in the database, if it does not exist, return an error message. If it does exist.
    const user= await prisma.user.findUnique({
      where: { south_african_id: southAfricanId },
      select: { south_african_id: true }
    });

    //ID check in database 
    if(!user)
    {
      return res.status(404).json({ error: "User with this ID not found", can_proceed: false });
    }

    await logAudit(prisma, southAfricanId, "PASSWORD_RESET_REQUESTED", req, {
      decription: "User verified their ID to initiate a password reset.",
      status: "success"
    });
    
    return res.status(200).json({
      message:
        "If the ID is registered, you may proceed to set a new password.",
      can_proceed: true,
    });
  } catch (error) {
    console.error("POST /api/users/verify-id failed:", error);
    return res.status(500).json({ error: "Failed to verify ID" });
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  const southAfricanId = sanitizeText(req.body?.south_african_id);
  const password = typeof req.body?.password === "string" ? req.body.password : null;

  if (!southAfricanId || !password) {
    return res.status(400).json({ error: "south_african_id and password are required" });
  }

  if (!isValidSouthAfricanId(southAfricanId)) {
    return res.status(400).json({ error: "Invalid south_african_id format" });
  }

  if (!isStrongPassword(password)) {
    return res.status(400).json({
      error:
        "Password must be 8-72 chars and include uppercase, lowercase, number and symbol",
    });
  }

  const rateLimitKey = getRateLimitKey(req, "reset-password", southAfricanId);
  if (consumeRateLimit(rateLimitKey, 10, 15 * 60 * 1000)) {
    return res.status(429).json({ error: "Too many password reset attempts" });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { south_african_id: southAfricanId },
      select: { south_african_id: true }
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { south_african_id: southAfricanId },
        data: {
          password_hash: passwordHash,
          updated_at: new Date(),
        },
      });

      await logAudit(tx, southAfricanId, "USER_PASSWORD_RESET", req);
    });

    return res.status(200).json({ message: "Password updated successfully" });
  } catch (error) {
    console.error("POST /api/users/reset-password failed:", error);
    return res.status(500).json({ error: "Password reset failed" });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    const auth = (req as any).auth;
    if (!auth) {
      return res.status(401).json({ error: "Missing or invalid Authorization header" });
    }

    const southAfricanId = auth.userId;

    const firstName = sanitizeText(req.body?.first_name);
    const lastName = sanitizeText(req.body?.last_name);
    const email = sanitizeText(req.body?.email)?.toLowerCase() || null;
    const phoneNumber = normalizePhone(req.body?.phone_number);
    const homeAddress = sanitizeText(req.body?.home_address);

    if (
      firstName === null &&
      lastName === null &&
      email === null &&
      phoneNumber === null &&
      homeAddress === null
    ) {
      return res.status(400).json({
        error: "No field has been provided for update. At least one of first_name, last_name, email, phone_number or home_address must be provided.",
      });
    }

    if (firstName !== null && !isValidName(firstName)) {
      return res.status(400).json({ error: "Invalid first_name. Cannot contain special characters." });
    }

    if (lastName !== null && !isValidName(lastName)) {
      return res.status(400).json({ error: "Invalid last_name. Cannot contain special characters." });
    }

    if (email !== null && !isValidEmail(email)) {
      return res.status(400).json({ error: "Invalid email format. Must be in the format example@domain.com" });
    }

    if (phoneNumber !== null && !isValidPhoneNumber(phoneNumber)) {
      return res.status(400).json({ error: "Invalid phone_number format. Must be 10 digits in length with characters 0-9" });
    }

    const updatedUser = await prisma.user.update({
      where: { south_african_id: southAfricanId },
      data: {
        ...(firstName !== null ? { first_name: firstName } : {}),
        ...(lastName !== null ? { last_name: lastName } : {}),
        ...(email !== null ? { email } : {}),
        ...(phoneNumber !== null ? { phone_number: phoneNumber } : {}),
        ...(homeAddress !== null ? { home_address: homeAddress } : {}),
        updated_at: new Date(),
      },
      select: {
        first_name: true,
        last_name: true,
        email: true,
        phone_number: true,
        home_address: true,
      },
    });

    await logAudit(prisma, southAfricanId, "USER_PROFILE_UPDATED", req, {
      description: "User updated their profile",
      status: "success",
      updatedFields: {
        ...(firstName !== null ? { first_name: true } : {}),
        ...(lastName !== null ? { last_name: true } : {}),
        ...(email !== null ? { email: true } : {}),
        ...(phoneNumber !== null ? { phone_number: true } : {}),
        ...(homeAddress !== null ? { home_address: true } : {}),
      }
    });

    return res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error: unknown) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return res.status(409).json({ error: "User with this email already exists" });
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return res.status(404).json({ error: "User with these credentials not found" });
    }

    console.error("PUT /api/users/profile failed:", error);
    return res.status(500).json({ error: "Profile update failed" });
  }
};

export const getLinkedAccounts = async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  const southAfricanId = authReq.auth?.userId;

  if (!southAfricanId) {
    return res.status(401).json({ success: false, error: "Unauthorized" });
  }

  try {
    const linkedAccountRows = await prisma.accountLink.findMany({
      where: {
        south_african_id: southAfricanId,
        is_active: true,
      },
    });

    if (!linkedAccountRows.length) {
      return res.status(200).json({ success: true, data: [] });
    }

    const linkedAccountIds = linkedAccountRows.map((link: { municipal_account_id: number }) => link.municipal_account_id);

    const linkedAccounts = await prisma.account.findMany({
      where: {
        account_id: { in: linkedAccountIds },
      },
    });

    return res.status(200).json({ success: true, data: linkedAccounts });
  } catch (err) {
    console.error("GET /api/users/linked failed:", err);
    return res.status(500).json({ success: false, error: "Failed to fetch linked accounts" });
  }
};

export const linkMunicipalAccount = async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  const southAfricanId = authReq.auth?.userId;

  if (!southAfricanId) {
    return res.status(401).json({ success: false, error: "Unauthorized" });
  }

  const accountId = Number(req.body.account_id || req.body.municipal_account_id);
  const accountNumber = req.body.account_number?.toString?.().trim();

  if ((!accountId || Number.isNaN(accountId)) && !accountNumber) {
    return res.status(400).json({
      success: false,
      error: "Missing required field. Provide account_id or account_number",
    });
  }

  try {
    const account = accountId && !Number.isNaN(accountId)
      ? await prisma.account.findUnique({ where: { account_id: accountId } })
      : await prisma.account.findUnique({ where: { account_number: accountNumber! } });

    if (!account) {
      return res.status(404).json({ success: false, error: "Municipal account not found" });
    }

    const claimedByAnotherUser = await prisma.accountLink.findFirst({
      where: {
        municipal_account_id: account.account_id,
        is_active: true,
        south_african_id: { not: southAfricanId },
      },
    });

    if (claimedByAnotherUser) {
      return res.status(403).json({
        success: false,
        error: "This municipal account is already linked to another user",
      });
    }

    const existingLink = await prisma.accountLink.findFirst({
      where: {
        south_african_id: southAfricanId,
        municipal_account_id: account.account_id,
      },
    });

    if (existingLink) {
      if (existingLink.is_active) {
        return res.status(409).json({ success: false, error: "This account is already linked to your profile" });
      }

      const updatedLink = await prisma.accountLink.update({
        where: { id: existingLink.id },
        data: { is_active: true },
      });

      await logAudit(prisma, southAfricanId, "ACCOUNT_LINKED", req, {
        account_id: account.account_id,
        account_number: account.account_number,
        description: "Municipal account linked",
        status: "success"
      });

      return res.status(200).json({
        success: true,
        message: "Existing account link reactivated",
        data: { link: updatedLink, account },
      });
    }

    const newLink = await prisma.accountLink.create({
      data: {
        south_african_id: southAfricanId,
        municipal_account_id: account.account_id,
        is_active: true,
      },
    });

    await logAudit(prisma, southAfricanId, "ACCOUNT_LINKED", req, {
      account_id: account.account_id,
      account_number: account.account_number,
      description: "Municipal account linked",
      status: "success"
    });

    return res.status(201).json({
      success: true,
      message: "Municipal account linked successfully",
      data: { link: newLink, account },
    });
  } catch (err) {
    console.error("POST /api/users/link failed:", err);
    return res.status(500).json({ success: false, error: "Failed to link municipal account" });
  }
};

export const unlinkMunicipalAccount = async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  const southAfricanId = authReq.auth?.userId;

  if (!southAfricanId) {
    return res.status(401).json({ success: false, error: "Unauthorized" });
  }

  const accountId = Number(req.params.accountId);
  if (!accountId || Number.isNaN(accountId) || accountId <= 0) {
    return res.status(400).json({ success: false, error: "Invalid accountId parameter" });
  }

  try {
    const existingLink = await prisma.accountLink.findFirst({
      where: { municipal_account_id: accountId, south_african_id: southAfricanId },
    });

    if (!existingLink) {
      return res.status(404).json({ success: false, error: "Linked account not found" });
    }

    await prisma.accountLink.update({
      where: { id: existingLink.id },
      data: { is_active: false },
    });

    await logAudit(prisma, southAfricanId, "ACCOUNT_UNLINKED", req, {
      account_id: accountId,
      description: "Municipal account unlinked",
      status: "success"
    });

    return res.status(200).json({ success: true, message: "Account unlinked successfully" });
  } catch (err) {
    console.error("DELETE /api/users/unlink/:accountId failed:", err);
    return res.status(500).json({ success: false, error: "Failed to unlink municipal account" });
  }
};

router.get("/", authenticateAccessToken, getUsers);
router.get("/admin/list", authenticateAccessToken, getAdminUsers);
router.patch("/admin/:southAfricanId/role", authenticateAccessToken, updateUserRoleAsAdmin);
router.patch("/admin/:southAfricanId/status", authenticateAccessToken, updateUserStatusAsAdmin);
router.get("/activity-history", authenticateAccessToken, getUserActivityHistory);
router.get("/get-profile", authenticateAccessToken, getProfile);
router.put("/update-profile", authenticateAccessToken, updateProfile);
router.post("/register", register);
router.post("/request-otp", requestOtp);
router.post("/verify-otp", verifyOtp);
router.post("/login", login);
router.post("/verify-id", verifyId);
router.post("/reset-password", resetPassword);
router.post("/new-token", newToken);
router.delete("/logout", logout);
router.get("/linked", authenticateAccessToken, getLinkedAccounts);
router.post("/link", authenticateAccessToken, linkMunicipalAccount);
router.delete("/unlink/:accountId", authenticateAccessToken, unlinkMunicipalAccount);
router.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Unhandled /api/users error:", err);
  return res.status(500).json({ error: "Internal server error" });
});

export default router;
