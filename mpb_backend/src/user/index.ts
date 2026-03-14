import { Router, Request, Response, NextFunction } from "express";
import bcrypt from "bcrypt";
import jwt, { JwtPayload } from "jsonwebtoken";
import { Prisma } from "../generatedPrisma/client";
import { prisma } from "../prisma";
import { sendEmail } from "./sendEmail";
import { otp2fa } from "better-auth/plugins";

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

class InvalidRefreshTokenError extends Error {}

type RoleLookupClient = {
  userRole: {
    findMany: typeof prisma.userRole.findMany;
  };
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

export const getUsers = async (_req: Request, res: Response) => {
  try {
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
    console.error("GET /api/users failed:", error);
    return res.status(500).json({ error: "Failed to fetch users" });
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
          purpose: "LOGIN",
          expires_at: expiresAt,
          is_used: false,
        },
      });

      // Send email with OTP
      await sendEmail({
        to: email,
        subject: "Welcome! Verify your email",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #333;">Welcome ${firstName}!</h2>
              <p>Thank you for registering. Please verify your email by entering the one time pin provided below:</p>
              <h3>${otp}</h3>
              <p>If you didn't make this registration, please ignore this email.</p>
              <p>This code will expire in 5 minutes.</p>
              <p>Best regards,<br>Your User-App Team</p>
          </div>
        `,
        text: `Welcome ${firstName}! Thank you for registering. Please verify your email by entering the one time pin: ${otp}\n\nThis code will expire in 5 minutes.`,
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
  const email = sanitizeText(req.body?.email)?.toLowerCase() || null;
  const otp = sanitizeText(req.body?.otp);

  if (!email || !otp) {
    return res.status(400).json({ error: "email and otp are required" });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "Invalid email format" });
  }

  const rateLimitKey = getRateLimitKey(req, "verify-otp", email);
  if (consumeRateLimit(rateLimitKey, 5, 15 * 60 * 1000)) {
    return res.status(429).json({ error: "Too many verification attempts" });
  }

  try {
    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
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

    // Find the OTP record
    const otpRecord = await prisma.authOtp.findFirst({
      where: {
        south_african_id: user.south_african_id,
        purpose: "LOGIN",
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
    const isValidOtp = await bcrypt.compare(otp, otpRecord.otp_hash);
    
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

    await logAudit(prisma, user.south_african_id, "USER_LOGIN_VIA_OTP", req, {
      email,
      roles,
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
  const email = sanitizeText(req.body?.email)?.toLowerCase() || null;

  if (!email) {
    return res.status(400).json({ error: "email is required" });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "Invalid email format" });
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
        purpose: "LOGIN",
        expires_at: expiresAt,
        is_used: false,
      },
    });

    // Send email with OTP
    await sendEmail({
      to: email,
      subject: "Login verification",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Login Verification</h2>
            <p>Hello ${user.first_name},</p>
            <p>Please verify your login by entering the one time pin provided below:</p>
            <h3>${otp}</h3>
            <p>If you didn't make this login attempt, please ignore this email.</p>
            <p>This code will expire in 5 minutes.</p>
            <p>Best regards,<br>Your User-App Team</p>
        </div>
      `,
      text: `Hello ${user.first_name},\n\nPlease verify your login by entering the one time pin: ${otp}\n\nIf you didn't make this login attempt, please ignore this email.\n\nThis code will expire in 5 minutes.`,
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

router.get("/", getUsers);
router.post("/register", register);
router.post("/request-otp", requestOtp);
router.post("/verify-otp", verifyOtp);
router.post("/login", login);
router.post("/new-token", newToken);
router.delete("/logout", logout);
router.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Unhandled /api/users error:", err);
  return res.status(500).json({ error: "Internal server error" });
});

export default router;
