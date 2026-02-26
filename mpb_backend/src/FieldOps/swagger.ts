const fieldOpsSwagger = {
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
        responses: { 200: { description: "A list of worker objects" } },
      },
    },
    "/api/field-ops/jobs/assigned/{workerId}": {
      get: {
        tags: ["FieldOps"],
        summary: "Get assigned jobs for a specific worker",
        parameters: [
          {
            name: "workerId",
            in: "path",
            required: true,
            schema: { type: "integer", example: 1 },
          },
        ],
        responses: { 200: { description: "A list of job objects" } },
      },
    },
    "/api/field-ops/jobs/{jobId}/team": {
      get: {
        tags: ["FieldOps"],
        summary: "Get the team (worker IDs) for a specific job",
        parameters: [
          {
            name: "jobId",
            in: "path",
            required: true,
            schema: { type: "integer", example: 101 },
          },
        ],
        responses: { 200: { description: "A list of worker IDs" } },
      },
    },
    "/api/field-ops/jobs/{jobId}/start": {
      post: {
        tags: ["FieldOps"],
        summary: "Mark a job as 'IN_PROGRESS'",
        parameters: [
          {
            name: "jobId",
            in: "path",
            required: true,
            schema: { type: "integer", example: 101 },
          },
        ],
        responses: { 200: { description: "The updated job object" } },
      },
    },
    "/api/field-ops/jobs/{jobId}/complete": {
      post: {
        tags: ["FieldOps"],
        summary: "Submit a job for Quality Check with evidence",
        parameters: [
          {
            name: "jobId",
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
        responses: { 200: { description: "Confirmation of submission" } },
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
                properties: {
                  status: { type: "string", enum: ["FREE", "BUSY", "ON_BREAK"] },
                },
              },
            },
          },
        },
        responses: { 200: { description: "Confirmation of status update" } },
      },
    },
    "/api/field-ops/workers/{workerId}/notifications": {
        get: {
            tags: ["FieldOps"],
            summary: "Get notifications for a specific worker",
            parameters: [
              {
                name: "workerId",
                in: "path",
                required: true,
                schema: { type: "integer", example: 1 },
              },
            ],
            responses: { 200: { description: "A list of notification objects" } },
        }
    }
  },
  tags: [{ name: "FieldOps", description: "Field Operations" }],
};

export default fieldOpsSwagger;
