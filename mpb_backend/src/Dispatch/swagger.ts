const dispatchSwagger = {
  paths: {
    "/api/dispatch/createWorkOrder": {
      post: {
        tags: ["Dispatch"],
        summary: "Create a new work order",
        description: "Creates a new work order linked to a fault, category, and work group.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  category_id: { type: "integer", example: 1 },
                  fault_id: { type: "integer", example: 5 },
                  group_id: { type: "integer", example: 2 },
                  priority: { type: "string", example: "high" },
                  status: { type: "string", example: "pending" }
                },
                required: ["category_id", "fault_id", "group_id", "priority"]
              }
            }
          }
        },
        responses: {
          201: {
            description: "Work order created successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    work_order_id: { type: "integer", example: 1 },
                    category_id: { type: "integer", example: 1 },
                    fault_id: { type: "integer", example: 5 },
                    group_id: { type: "integer", example: 2 },
                    priority: { type: "string", example: "high" },
                    status: { type: "string", example: "pending" },
                    created_at: { type: "string", format: "date-time" }
                  }
                }
              }
            }
          },
          400: { description: "Missing required fields" },
          409: { description: "Work order already exists" },
          500: { description: "Failed to create work order" }
        }
      }
    }
  },
  tags: [{ name: "Dispatch", description: "Operations related to dispatching" }]
};

export default dispatchSwagger;