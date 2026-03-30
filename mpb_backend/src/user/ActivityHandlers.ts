import { Request, Response } from "express";
import {prisma} from '../prisma'

export const getUserActivityHistory = async (req: Request, res: Response) => {
    try {
        const auth = (req as any).auth || (req as any).user;
        if (!auth) {
        return res.status(401).json({ error: "Missing or invalid Authorization header" });
        }

        const southAfricanId = auth.sub;

        const limit = parseInt(req.query.limit as string) || 20;
        const skip = parseInt(req.query.skip as string) || 0;

        const safeLimit = Math.min(limit, 50);

        const logs = await prisma.auditLog.findMany({
            where: {south_african_id: southAfricanId},
            orderBy: {created_at: "desc"},
            take: safeLimit,
            skip: skip
        });

        const formattedActivity = logs.map((log) => {
            const details = typeof log.details === "string" ? JSON.parse(log.details) : (log.details as any) || {};

            return {
                id: log.audit_id,
                action: log.action,
                description: details.description || details.note || "System action",
                device: details.userAgent || details.device || "Unknown Device",
                status: details.status || "success",
                performedAt: log.created_at,
            };
        });

        return res.status(200).json({
            status: "success",
            data: formattedActivity
        });  
    } catch (error) {
        console.error("GET /api/users/activity-history failed: ", error);
        return res.status(500).json({
            error: "Failed to retrieve activity history."
        });
    }
}
