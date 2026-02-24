const dispatchSwagger = {
  paths: {
    "/api/dispatch": {
      post: {
        tags: ["Dispatch"],
        summary: "Create a dispatch request",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  details: { type: "string", example: "Urgent delivery to site A" }
                },
                required: ["details"]
              }
            }
          }
        },
        responses: {
          201: { description: "Dispatch created" }
        }
      }
    },
    "/api/dispatch/test_1": {
      post: {
        tags: ["Dispatch"],
        summary: "Example endpoint (test_1)",
        description: "Template endpoint to show how to add a new API route.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  jobName: { type: "string", example: "Night Shift" },
                  priority: { type: "string", example: "high" }
                },
                required: ["jobName", "priority"]
              }
            }
          }
        },
        responses: {
          201: {
            description: "test_1 created"
          }
        }
      }
    }
  },
  tags: [{ name: "Dispatch", description: "Operations related to dispatching" }]
};

export default dispatchSwagger;
