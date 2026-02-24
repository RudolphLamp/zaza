const fieldOpsSwagger = {
  paths: {
    "/api/field-ops": {
      get: {
        tags: ["FieldOps"],
        summary: "Retrieve field operations",
        responses: {
          200: {
            description: "List of field operations",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      id: { type: "string", example: "F-001" },
                      operation: { type: "string", example: "Survey" }
                    }
                  }
                }
              }
            }
          }
        }
      },
      post: {
        tags: ["FieldOps"],
        summary: "Create a field operation",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  operation: { type: "string", example: "Inspection" }
                },
                required: ["operation"]
              }
            }
          }
        },
        responses: {
          201: { description: "Field operation created" }
        }
      }
    }
  },
  tags: [{ name: "FieldOps", description: "Operations related to field operations" }]
};

export default fieldOpsSwagger;
