import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

export const ACCESS_TOKEN_TTL = "15m";
export const REFRESH_TOKEN_TTL = "7d";

export type TokenType = "access" | "refresh";

export type AuthTokenPayload = JwtPayload & {
    sub: string;
    roles: string[];
    type: TokenType;
};

export type AuthenticatedRequest = Request & {
    auth?: {
        userId: string;
        roles: string[];
        tokenType: TokenType;
        token: string;
        payload: AuthTokenPayload;
    };
};

function getRequiredEnv(name: string): string {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Missing required environment variable: ${name}`);
    }
    return value;
}

function normalizeRoles(value: unknown): string[] {
    if (!Array.isArray(value)) {
        return [];
    }

    return value.filter((role): role is string => typeof role === "string");
}

function parseTokenPayload(
    decoded: string | JwtPayload,
    expectedType: TokenType
): AuthTokenPayload {
    if (typeof decoded === "string" || typeof decoded.sub !== "string") {
        throw new Error("Invalid token payload");
    }

    if (decoded.type !== expectedType) {
        throw new Error(`Invalid token type: expected ${expectedType}`);
    }

    return {
        ...decoded,
        sub: decoded.sub,
        roles: normalizeRoles(decoded.roles),
        type: expectedType,
    };
}

function getBearerToken(authorizationHeader: string | undefined): string | null {
    if (!authorizationHeader) {
        return null;
    }

    const [scheme, token] = authorizationHeader.split(" ");
    if (scheme !== "Bearer" || !token) {
        return null;
    }

    return token;
}

export function signAccessToken(southAfricanId: string, roles: string[]): string {
    const accessSecret = getRequiredEnv("ACCESS_TOKEN_SECRET");
    return jwt.sign({ sub: southAfricanId, roles, type: "access" }, accessSecret, {
        expiresIn: ACCESS_TOKEN_TTL,
    });
}

export function signRefreshToken(southAfricanId: string, roles: string[]): string {
    const refreshSecret = getRequiredEnv("REFRESH_TOKEN_SECRET");
    return jwt.sign({ sub: southAfricanId, roles, type: "refresh" }, refreshSecret, {
        expiresIn: REFRESH_TOKEN_TTL,
    });
}

export function verifyAccessToken(token: string): AuthTokenPayload {
    const accessSecret = getRequiredEnv("ACCESS_TOKEN_SECRET");
    const decoded = jwt.verify(token, accessSecret);
    return parseTokenPayload(decoded, "access");
}

export function verifyRefreshToken(token: string): AuthTokenPayload {
    const refreshSecret = getRequiredEnv("REFRESH_TOKEN_SECRET");
    const decoded = jwt.verify(token, refreshSecret);
    return parseTokenPayload(decoded, "refresh");
}

export function authenticateAccessToken(
    req: Request,
    res: Response,
    next: NextFunction
) {
    const token = getBearerToken(req.get("authorization") || undefined);

    if (!token) {
        return res.status(401).json({ error: "Missing or invalid Authorization header" });
    }

    try {
        const payload = verifyAccessToken(token);
        (req as AuthenticatedRequest).auth = {
            userId: payload.sub,
            roles: payload.roles,
            tokenType: payload.type,
            token,
            payload,
        };
        return next();
    } catch (_error) {
        return res.status(401).json({ error: "Invalid or expired access token" });
    }
}
