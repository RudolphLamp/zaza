const userSwagger = {
  paths: {
    "/api/users": {
      get: {
        tags: ["Users"],
        summary: "Retrieve all users",
        responses: {
          200: {
            description: "List of users",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      id: { type: "string", example: "U-001" },
                      email: { type: "string", format: "email", example: "user@example.com" }
                    }
                  }
                }
              }
            }
          }
        }
      },
      post: {
        tags: ["Users"],
        summary: "Create a new user",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  email: { type: "string", format: "email", example: "new.user@example.com" }
                },
                required: ["email"]
              }
            }
          }
        },
        responses: {
          201: { description: "User created" }
        }
      }
    }
  },
  tags: [{ name: "Users", description: "Operations related to users" }]
};

export default userSwagger;
