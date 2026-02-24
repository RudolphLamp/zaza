const servicesSwagger = {
  paths: {
    "/api/services": {
      get: {
        tags: ["Services"],
        summary: "Retrieve all services",
        responses: {
          200: {
            description: "List of services",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      id: { type: "string", example: "S-001" },
                      name: { type: "string", example: "Delivery Service" }
                    }
                  }
                }
              }
            }
          }
        }
      },
      post: {
        tags: ["Services"],
        summary: "Create a new service",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string", example: "Express Delivery" }
                },
                required: ["name"]
              }
            }
          }
        },
        responses: {
          201: { description: "Service created" }
        }
      }
    }
  },
  tags: [{ name: "Services", description: "Operations related to services" }]
};

export default servicesSwagger;
