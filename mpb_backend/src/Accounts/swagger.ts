const accountsSwagger = {
  paths: {
    "/api/accounts": {
      get: {
        tags: ["Accounts"],
        summary: "Retrieve all accounts",
        responses: {
          200: {
            description: "List of accounts",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      id: { type: "string", example: "A-001" },
                      name: { type: "string", example: "Main Account" }
                    }
                  }
                }
              }
            }
          }
        }
      },
      post: {
        tags: ["Accounts"],
        summary: "Create a new account",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string", example: "New Account" }
                },
                required: ["name"]
              }
            }
          }
        },
        responses: {
          201: { description: "Account created" }
        }
      }
    }
  },
  tags: [{ name: "Accounts", description: "Operations related to accounts" }]
};

export default accountsSwagger;
