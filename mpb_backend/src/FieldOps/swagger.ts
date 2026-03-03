const fieldOpsSwagger = {
  tags: [{ name: "FieldOps", description: "Field Operations" }],
  paths: {
    "/api/field-ops/workers": {
      get: {
        tags: ["FieldOps"],
        summary: "Get details for one or more workers",
        parameters: [
          {
            name: "ids",
            in: "query",
            required: true,
            schema: { type: "string", example: "1,2" },
            description: "Comma-separated list of worker IDs",
          },
        ],
        responses: {
          200: { description: "A list of worker objects" },
          400: { description: "Missing or invalid ids query parameter" },
        },
      },
    },

    "/api/field-ops/work-orders/assigned/{workerId}": {
      get: {
        tags: ["FieldOps"],
        summary: "Get assigned work orders for a specific worker",
        parameters: [
          {
            name: "workerId",
            in: "path",
            required: true,
            schema: { type: "integer", example: 1 },
          },
        ],
        responses: {
          200: { description: "A list of work order objects" },
          400: { description: "Invalid workerId" },
        },
      },
    },

    "/api/field-ops/work-orders/{workOrderId}/team": {
      get: {
        tags: ["FieldOps"],
        summary: "Get the team (group members) for a specific work order",
        parameters: [
          {
            name: "workOrderId",
            in: "path",
            required: true,
            schema: { type: "integer", example: 101 },
          },
        ],
        responses: {
          200: { description: "A list of group member objects" },
          400: { description: "Invalid workOrderId" },
          404: { description: "Work order not assigned to a group" },
        },
      },
    },

    "/api/field-ops/work-orders/{workOrderId}/start": {
      post: {
        tags: ["FieldOps"],
        summary: "Mark a work order as IN_PROGRESS",
        parameters: [
          {
            name: "workOrderId",
            in: "path",
            required: true,
            schema: { type: "integer", example: 101 },
          },
        ],
        responses: {
          200: { description: "The updated work order object" },
          400: { description: "Work order cannot be started (wrong status / invalid id)" },
          404: { description: "Work order not found" },
        },
      },
    },

    "/api/field-ops/work-orders/{workOrderId}/complete": {
      post: {
        tags: ["FieldOps"],
        summary: "Submit a work order for Quality Check with evidence",
        parameters: [
          {
            name: "workOrderId",
            in: "path",
            required: true,
           schema: { type: "integer", example: 101 },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  notes: { type: "string", example: "Replaced the valve." },
                  image_base64: { type: "string", example: "data:image/jpeg;base64,..." },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Confirmation of submission" },
          400: { description: "Invalid workOrderId" },
          404: { description: "Work order not assigned to a group / not found" },
        },
      },
    },

    "/api/field-ops/workers/{workerId}/status": {
      put: {
        tags: ["FieldOps"],
        summary: "Update a worker's availability status",
        parameters: [
          {
            name: "workerId",
            in: "path",
            required: true,
            schema: { type: "integer", example: 1 },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["availability"],
                properties: {
                  availability: { type: "string", enum: ["FREE", "BUSY", "ON_BREAK"], example: "FREE" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Confirmation of status update" },
          400: { description: "Invalid availability or workerId" },
          404: { description: "Worker not found" },
        },
      },
    },

    "/api/field-ops/workers/{workerId}/notifications": {
      get: {
        tags: ["FieldOps"],
        summary: "Get notifications for a worker",
        parameters: [
          {
            name: "workerId",
            in: "path",
            required: true,
            schema: { type: "integer", example: 1 },
          },
        ],
        responses: {
          200: { description: "A list of notification objects" },
          400: { description: "Invalid workerId" },
        },
      },
    },

    "/api/field-ops/work-orders/{workOrderId}/equipment": {
      get: {
        tags: ["FieldOps"],
        summary: "Get assigned equipment for a work order",
        parameters: [
          {
            name: "workOrderId",
            in: "path",
            required: true,
            schema: { type: "integer", example: 101 },
          },
        ],
        responses: {
          200: { description: "A list of equipment objects" },
          400: { description: "Invalid workOrderId" },
          404: { description: "Work order not assigned to a group" },
        },
      },
    },

    "/api/field-ops/work-orders/{workOrderId}/vehicles": {
      get: {
        tags: ["FieldOps"],
        summary: "Get assigned vehicles for a work order",
        parameters: [
          {
            name: "workOrderId",
            in: "path",
            required: true,
            schema: { type: "integer", example: 101 },
          },
        ],
        responses: {
          200: { description: "A list of vehicle objects" },
          400: { description: "Invalid workOrderId" },
          404: { description: "Work order not assigned to a group" },
        },
      },
    },

    "/api/field-ops/sync": {
      post: {
        tags: ["FieldOps"],
        summary: "Synchronize offline updates from a client",
        description:
          "Receives a batch of offline updates (e.g., status changes, evidence submission), applies them, and returns which updates succeeded/failed.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["worker_id", "updates"],
                properties: {
                  worker_id: { type: "integer", example: 1 },
                  updates: {
                    type: "array",
                    items: {
                      type: "object",
                      required: ["work_order_id", "action", "payload"],
                      properties: {
                        local_id: { type: "string", description: "Client-side tracking ID (optional)" },
                        work_order_id: { type: "integer", example: 101 },
                        action: { type: "string", enum: ["UPDATE_STATUS", "SUBMIT_EVIDENCE"] },
                        payload: { type: "object" },
                      },
                    },
                    example: [
                      {
                        local_id: "temp-1",
                        work_order_id: 101,
                        action: "UPDATE_STATUS",
                        payload: { status: "PENDING_QC" },
                      },
                      {
                        local_id: "temp-2",
                        work_order_id: 102,
                        action: "SUBMIT_EVIDENCE",
                        payload: { notes: "Fixed.", image_base64: null },
                      },
                    ],
                  },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Sync process result (processed_ids + failed_ids)" },
          400: { description: "Invalid sync payload" },
        },
      },
    },
  },
};

export default fieldOpsSwagger;