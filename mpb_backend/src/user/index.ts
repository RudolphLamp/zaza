import { Router, Request, Response, NextFunction } from "express";
import bcrypt from "bcrypt";
import jwt, { JwtPayload } from "jsonwebtoken";
import { Prisma } from "../generatedPrisma/client";
import { prisma } from "../prisma";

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

type LinkedAccountStatus = "Linked" | "Inactive";

type LinkedAccountSummary = {
  id: number;
  municipal_account_id: number;
  municipal_account_number: string;
  property_descriptor: string;
  linked_status: LinkedAccountStatus;
  linked_date: string | null;
};

class InvalidRefreshTokenError extends Error {}
class AccountAlreadyLinkedError extends Error {}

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

function normalizeAccountNumber(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim().replace(/\s+/g, "");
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

function toLinkedAccountSummary(
  link: {
    id: number;
    municipal_account_id: number;
    is_active: boolean | null;
    created_at: Date | null;
  },
  account: {
    account_number: string;
    property_address: string;
  }
): LinkedAccountSummary {
  return {
    id: link.id,
    municipal_account_id: link.municipal_account_id,
    municipal_account_number: account.account_number,
    property_descriptor: account.property_address,
    linked_status: link.is_active === false ? "Inactive" : "Linked",
    linked_date: link.created_at ? link.created_at.toISOString() : null,
  };
}

async function ensureUserExists(southAfricanId: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { south_african_id: southAfricanId },
    select: { south_african_id: true },
  });

  return Boolean(user);
}

async function getLinkedAccountsForUser(
  southAfricanId: string
): Promise<LinkedAccountSummary[]> {
  const links = await prisma.accountLink.findMany({
    where: { south_african_id: southAfricanId },
    orderBy: { created_at: "desc" },
    select: {
      id: true,
      municipal_account_id: true,
      is_active: true,
      created_at: true,
    },
  });

  if (links.length === 0) {
    return [];
  }

  const municipalAccountIds = links.map((link) => link.municipal_account_id);
  const accounts = await prisma.account.findMany({
    where: { account_id: { in: municipalAccountIds } },
    select: {
      account_id: true,
      account_number: true,
      property_address: true,
    },
  });

  const accountById = new Map(
    accounts.map((account) => [account.account_id, account])
  );

  return links
    .map((link) => {
      const account = accountById.get(link.municipal_account_id);
      if (!account) {
        return null;
      }

      return toLinkedAccountSummary(link, account);
    })
    .filter((account): account is LinkedAccountSummary => account !== null);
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

export const verifyOtp = async (_req: Request, res: Response) => {
  // Demo 1 keeps OTP disabled while preserving auth_otps table mapping in Prisma.
  return res.status(410).json({ error: "OTP_DISABLED" });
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

export const getLinkedAccounts = async (req: Request, res: Response) => {
  const southAfricanId = sanitizeText(req.params?.southAfricanId);

  if (!southAfricanId) {
    return res.status(400).json({ error: "southAfricanId is required" });
  }

  if (!isValidSouthAfricanId(southAfricanId)) {
    return res.status(400).json({ error: "Invalid southAfricanId format" });
  }

  try {
    const userExists = await ensureUserExists(southAfricanId);
    if (!userExists) {
      return res.status(404).json({ error: "User not found" });
    }

    const linkedAccounts = await getLinkedAccountsForUser(southAfricanId);

    return res.status(200).json({
      data: linkedAccounts,
      count: linkedAccounts.length,
    });
  } catch (error) {
    console.error("GET /api/users/:southAfricanId/account-links failed:", error);
    return res.status(500).json({ error: "Failed to fetch linked accounts" });
  }
};

export const createLinkedAccount = async (req: Request, res: Response) => {
  const southAfricanId = sanitizeText(req.params?.southAfricanId);
  const municipalAccountNumber = normalizeAccountNumber(
    req.body?.municipalAccountNumber
  );
  const propertyDescriptor = sanitizeText(req.body?.propertyDescriptor);

  if (!southAfricanId) {
    return res.status(400).json({ error: "southAfricanId is required" });
  }

  if (!isValidSouthAfricanId(southAfricanId)) {
    return res.status(400).json({ error: "Invalid southAfricanId format" });
  }

  if (!municipalAccountNumber || !propertyDescriptor) {
    return res.status(400).json({
      error: "municipalAccountNumber and propertyDescriptor are required",
    });
  }

  try {
    const userExists = await ensureUserExists(southAfricanId);
    if (!userExists) {
      return res.status(404).json({ error: "User not found" });
    }

    const createdLink = await prisma.$transaction(async (tx) => {
      let account = await tx.account.findUnique({
        where: { account_number: municipalAccountNumber },
        select: {
          account_id: true,
          account_number: true,
          property_address: true,
        },
      });

      if (!account) {
        // Temporary placeholder account creation until ownership/account verification
        // integration lands between User and Accounts services.
        account = await tx.account.create({
          data: {
            user_id: 0,
            property_address: propertyDescriptor,
            account_number: municipalAccountNumber,
          },
          select: {
            account_id: true,
            account_number: true,
            property_address: true,
          },
        });
      }

      const existingLink = await tx.accountLink.findFirst({
        where: {
          south_african_id: southAfricanId,
          municipal_account_id: account.account_id,
        },
        select: {
          id: true,
          municipal_account_id: true,
          is_active: true,
          created_at: true,
        },
      });

      if (existingLink) {
        throw new AccountAlreadyLinkedError("Account already linked");
      }

      const link = await tx.accountLink.create({
        data: {
          south_african_id: southAfricanId,
          municipal_account_id: account.account_id,
          is_active: true,
        },
        select: {
          id: true,
          municipal_account_id: true,
          is_active: true,
          created_at: true,
        },
      });

      await logAudit(tx, southAfricanId, "ACCOUNT_LINKED", req, {
        municipalAccountNumber,
        propertyDescriptor,
        municipalAccountId: account.account_id,
      });

      return toLinkedAccountSummary(link, account);
    });

    return res.status(201).json({
      message: "Account linked successfully",
      data: createdLink,
    });
  } catch (error: unknown) {
    if (error instanceof AccountAlreadyLinkedError) {
      return res.status(409).json({ error: "Account already linked" });
    }

    console.error("POST /api/users/:southAfricanId/account-links failed:", error);
    return res.status(500).json({ error: "Failed to link account" });
  }
};

export const removeLinkedAccount = async (req: Request, res: Response) => {
  const southAfricanId = sanitizeText(req.params?.southAfricanId);
  const linkId = Number(req.params?.linkId);

  if (!southAfricanId) {
    return res.status(400).json({ error: "southAfricanId is required" });
  }

  if (!isValidSouthAfricanId(southAfricanId)) {
    return res.status(400).json({ error: "Invalid southAfricanId format" });
  }

  if (!Number.isInteger(linkId) || linkId <= 0) {
    return res.status(400).json({ error: "Invalid linkId parameter" });
  }

  try {
    const existingLink = await prisma.accountLink.findFirst({
      where: {
        id: linkId,
        south_african_id: southAfricanId,
      },
      select: {
        id: true,
        municipal_account_id: true,
      },
    });

    if (!existingLink) {
      return res.status(404).json({ error: "Linked account not found" });
    }

    await prisma.$transaction(async (tx) => {
      await tx.accountLink.delete({
        where: { id: existingLink.id },
      });

      await logAudit(tx, southAfricanId, "ACCOUNT_UNLINKED", req, {
        municipalAccountId: existingLink.municipal_account_id,
        linkId: existingLink.id,
      });
    });

    return res.status(200).json({ message: "Linked account removed successfully" });
  } catch (error) {
    console.error(
      "DELETE /api/users/:southAfricanId/account-links/:linkId failed:",
      error
    );
    return res.status(500).json({ error: "Failed to remove linked account" });
  }
};

router.get("/", getUsers);
router.get("/:southAfricanId/account-links", getLinkedAccounts);
router.post("/register", register);
router.post("/verify-otp", verifyOtp);
router.post("/login", login);
router.post("/:southAfricanId/account-links", createLinkedAccount);
router.post("/new-token", newToken);
router.delete("/:southAfricanId/account-links/:linkId", removeLinkedAccount);
router.delete("/logout", logout);
router.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Unhandled /api/users error:", err);
  return res.status(500).json({ error: "Internal server error" });
});

export default router;
