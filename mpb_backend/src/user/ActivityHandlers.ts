import { Request, Response } from "express";
import { prisma } from "../prisma";
import { AuthenticatedRequest } from "./auth";

const ACCOUNT_ACTIVITY_ACTIONS = new Set([
  "USER_REGISTERED",
  "USER_REGISTERED_AND_VERIFIED",
  "USER_LOGIN",
  "USER_LOGIN_VIA_OTP",
  "USER_LOGOUT",
  "USER_PASSWORD_RESET",
  "USER_PROFILE_UPDATED",
  "ACCOUNT_LINKED",
  "ACCOUNT_UNLINKED",
  "ADMIN_USER_ROLE_CHANGED",
  "ADMIN_USER_STATUS_CHANGED",
]);

const ACTION_DESCRIPTION_MAP: Record<string, string> = {
  USER_REGISTERED: "User account was created",
  USER_REGISTERED_AND_VERIFIED: "User account registration was verified",
  USER_LOGIN: "User logged in",
  USER_LOGIN_VIA_OTP: "User logged in using OTP verification",
  USER_LOGOUT: "User logged out",
  USER_PASSWORD_RESET: "Password was reset",
  USER_PROFILE_UPDATED: "Profile details were updated",
  ACCOUNT_LINKED: "A municipal account was linked",
  ACCOUNT_UNLINKED: "A municipal account was unlinked",
  ADMIN_USER_ROLE_CHANGED: "User role was changed by an administrator",
  ADMIN_USER_STATUS_CHANGED: "User status was changed by an administrator",
};

function parseDetails(raw: unknown): Record<string, unknown> {
  if (!raw) return {};
  if (typeof raw === "object" && !Array.isArray(raw)) {
    return raw as Record<string, unknown>;
  }
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      return {};
    }
  }
  return {};
}

function normalizeStatus(
  action: string,
  details: Record<string, unknown>
): "ok" | "failed" | undefined {
  const detailsStatus = typeof details.status === "string" ? details.status.toLowerCase() : null;

  if (action.includes("FAILED")) return "failed";
  if (detailsStatus && ["failed", "error", "fail"].includes(detailsStatus)) return "failed";
  if (ACCOUNT_ACTIVITY_ACTIONS.has(action)) return "ok";

  return undefined;
}

export const getUserActivityHistory = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthenticatedRequest;
    const southAfricanId = authReq.auth?.userId;
    if (!southAfricanId) {
      return res.status(401).json({ error: "Missing or invalid Authorization header" });
    }

    const limit = parseInt(req.query.limit as string, 10) || 20;
    const skip = parseInt(req.query.skip as string, 10) || 0;
    const safeLimit = Math.min(Math.max(limit, 1), 50);
    const safeSkip = Math.max(skip, 0);

    const [user, logs] = await Promise.all([
      prisma.user.findUnique({
        where: { south_african_id: southAfricanId },
        select: { first_name: true, last_name: true },
      }),
      prisma.auditLog.findMany({
        where: {
          south_african_id: southAfricanId,
          action: { in: Array.from(ACCOUNT_ACTIVITY_ACTIONS) },
        },
        orderBy: { created_at: "desc" },
        take: safeLimit,
        skip: safeSkip,
      }),
    ]);

    const actorName =
      user && (user.first_name || user.last_name)
        ? `${user.first_name ?? ""} ${user.last_name ?? ""}`.trim()
        : undefined;

    const formattedActivity = logs.map((log) => {
      const details = parseDetails(log.details);
      const description =
        typeof details.description === "string"
          ? details.description
          : ACTION_DESCRIPTION_MAP[log.action] || "Account activity recorded";
      const actor =
        typeof details.actor === "string" && details.actor.trim().length > 0
          ? details.actor
          : actorName;
      const status = normalizeStatus(log.action, details);

      return {
        id: log.audit_id,
        action: log.action,
        description,
        performedAt: log.created_at
          ? new Date(log.created_at).toISOString()
          : new Date(0).toISOString(),
        ...(actor ? { actor } : {}),
        ...(status ? { status } : {}),
      };
    });

    return res.status(200).json({
      status: "success",
      data: formattedActivity,
    });
  } catch (error) {
    console.error("GET /api/users/activity-history failed: ", error);
    return res.status(500).json({
      error: "Failed to retrieve activity history.",
    });
  }
};
