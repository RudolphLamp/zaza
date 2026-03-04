import { Router } from "express";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Prisma } from "../generated/prisma/client";

const VALID_PRIORITIES = ["low", "medium", "high", "critical"] as const;
const VALID_STATUSES = ["pending", "inProgress", "qualityCheck", "resolved"] as const;

type Priority = typeof VALID_PRIORITIES[number];
type Status = typeof VALID_STATUSES[number];

const router = Router();
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
export const prisma = new PrismaClient({ adapter });

router.post("/createWorkOrder", async (req, res) => {
  try {
    const { category_id, fault_id, group_id, priority, status } = req.body;

    if (!category_id || !fault_id || !group_id || !priority) {
      res.status(400).json({ error: "Missing required fields" });
      return;
    }

    if (!VALID_PRIORITIES.includes(priority as Priority)) {
      res.status(400).json({
        error: `Invalid priority "${priority}". Must be one of: ${VALID_PRIORITIES.join(", ")}.`,
      });
      return;
    }

    if (status && !VALID_STATUSES.includes(status as Status)) {
      res.status(400).json({
        error: `Invalid status "${status}". Must be one of: ${VALID_STATUSES.join(", ")}.`,
      });
      return;
    }

    const newWorkOrder = await prisma.work_order.create({
      data: {
        category_id: Number(category_id),
        fault_id: Number(fault_id),
        group_id: Number(group_id),
        priority,
        status: status || undefined,
      },
    });

    res.status(201).json(newWorkOrder);
  } catch (error) {
    console.error("Error creating work order:", error);

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2003") {
        const field = (error.meta?.fieldName as string) ?? "";
        let message = "Foreign key constraint failed.";
        if (field.includes("fault_id")) 
          message = `fault_id ${req.body.fault_id} does not exist in the faults table.`;
        else if (field.includes("group_id")) 
          message = `group_id ${req.body.group_id} does not exist in the work_group table.`;
        else if (field.includes("category_id")) 
          message = `category_id ${req.body.category_id} does not exist in the fault_categories table.`;
        res.status(400).json({ error: message });
        return;
      }

      if (error.code === "P2002") {
        res.status(409).json({ error: `A record with that value already exists (${error.meta?.target}).` });
        return;
      }
    }

    res.status(500).json({ error: "Failed to create work order" });
  }
});

export default router;