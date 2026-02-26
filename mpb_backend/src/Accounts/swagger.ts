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
    },
    "/api/accounts/{id}": {
      get: {
        tags: ["Accounts"],
        summary: "Get account by ID",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
            example: "A-001"
          }
        ],
        responses: {
          200: {
            description: "Account details",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    id: { type: "string", example: "A-001" },
                    name: { type: "string", example: "Main Account" },
                    balance: { type: "number", example: 1000.50 }
                  }
                }
              }
            }
          },
          404: { description: "Account not found" }
        }
      },
      put: {
        tags: ["Accounts"], 
        summary: "Update account",
        parameters: [
          {
            name: "id",
            in: "path", 
            required: true,
            schema: { type: "string" }
          }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string", example: "Updated Account" }
                }
              }
            }
          }
        },
        responses: {
          200: { description: "Account updated" },
          404: { description: "Account not found" }
        }
      }
    }
  },
  tags: [{ name: "Accounts", description: "Operations related to accounts" }]
};

export default accountsSwagger;
