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
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    count: { type: "number", example: 2 },
                    data: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          account_id: { type: "number", example: 1 },
                          user_id: { type: "number", example: 101 },
                          property_address: { type: "string", example: "123 Main St" },
                          account_number: { type: "string", example: "ACC-001" },
                          balance: { type: "number", example: 1250.50 },
                          due_date: { type: "string", format: "date", example: "2026-03-15" },
                          last_payment_date: { type: "string", format: "date", example: "2026-02-15" },
                          created_at: { type: "string", format: "date-time", example: "2026-01-01T00:00:00Z" }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          500: {
            description: "Server error",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: false },
                    error: { type: "string", example: "Database connection failed" }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/accounts/{accID}/disputes": {
      get: {
        tags: ["Accounts"],
        summary: "Get disputes for a specific account",
        parameters: [
          {
            name: "accID",
            in: "path",
            required: true,
            schema: { type: "integer" },
            example: 1
          }
        ],
        responses: {
          200: {
            description: "List of disputes for the account",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    count: { type: "number", example: 1 },
                    data: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          dispute_id: { type: "number", example: 1 },
                          account_id: { type: "number", example: 1 },
                          month: { type: "string", format: "date-time", example: "2026-02-01T00:00:00Z" },
                          reason: { type: "string", example: "Billing error" },
                          description: { type: "string", example: "Overcharged for water usage" },
                          status: { type: "string", example: "PENDING" },
                          created_at: { type: "string", format: "date-time", example: "2026-02-26T00:00:00Z" }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          400: {
            description: "Invalid account ID",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: false },
                    error: { type: "string", example: "Invalid accID parameter" }
                  }
                }
              }
            }
          },
          500: {
            description: "Server error",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: false },
                    error: { type: "string", example: "Database connection failed" }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/accounts/newDispute": {
      post: {
        tags: ["Accounts"],
        summary: "Create a new billing dispute",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  accID: { type: "number", example: 1, description: "Account ID" },
                  month: { type: "string", format: "date", example: "2026-02-01", description: "Month of the disputed bill" },
                  reason: { type: "string", example: "Billing error", description: "Reason for the dispute" },
                  description: { type: "string", example: "Overcharged for water usage", description: "Detailed description of the dispute" }
                },
                required: ["accID", "month", "reason", "description"]
              }
            }
          }
        },
        responses: {
          201: {
            description: "Dispute created successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    data: {
                      type: "object",
                      properties: {
                        dispute_id: { type: "number", example: 1 },
                        account_id: { type: "number", example: 1 },
                        month: { type: "string", format: "date-time", example: "2026-02-01T00:00:00Z" },
                        reason: { type: "string", example: "Billing error" },
                        description: { type: "string", example: "Overcharged for water usage" },
                        status: { type: "string", example: "PENDING" },
                        created_at: { type: "string", format: "date-time", example: "2026-02-26T00:00:00Z" }
                      }
                    }
                  }
                }
              }
            }
          },
          500: {
            description: "Server error",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: false },
                    error: { type: "string", example: "Database connection failed" }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/accounts/newAccount": {
      post: {
        tags: ["Accounts"],
        summary: "Create a new account (must be an existing user)",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  user_id: { 
                    type: "number", 
                    example: 99,
                    description: "ID of the user who owns this account"
                  },
                  property_address: { 
                    type: "string", 
                    example: "123 Main St, Springfield",
                    description: "Property address for the account"
                  },
                  account_number: { 
                    type: "string", 
                    example: "ACC-001",
                    description: "Unique account number"
                  },
                  balance: { 
                    type: "number", 
                    example: 0.00,
                    description: "Initial account balance (optional)"
                  },
                  due_date: { 
                    type: "string", 
                    format: "date", 
                    example: "2026-03-15",
                    description: "Due date for the account (optional)"
                  }
                },
                required: ["user_id", "property_address", "account_number"]
              }
            }
          }
        },
        responses: {
          201: {
            description: "Account created successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    data: {
                      type: "object",
                      properties: {
                        account_id: { type: "number", example: 1 },
                        user_id: { type: "number", example: 101 },
                        property_address: { type: "string", example: "123 Main St, Springfield" },
                        account_number: { type: "string", example: "ACC-001" },
                        balance: { type: "number", example: 0.00 },
                        due_date: { type: "string", format: "date", example: "2026-03-15" },
                        last_payment_date: { type: "string", format: "date", example: null },
                        created_at: { type: "string", format: "date-time", example: "2026-02-26T17:00:00Z" }
                      }
                    }
                  }
                }
              }
            }
          },
          400: {
            description: "Bad request - validation error",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: false },
                    error: { type: "string", example: "Missing fields: user_id, property_address and/or account_number" }
                  }
                }
              }
            }
          },
          409: {
            description: "Conflict - duplicate account number",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: false },
                    error: { type: "string", example: "Account number already exists" }
                  }
                }
              }
            }
          },
          500: {
            description: "Server error",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: false },
                    error: { type: "string", example: "Database connection failed" }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/accounts/account/{id}": {
      get: {
        tags: ["Accounts"],
        summary: "Get specific account by account ID",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
            example: 7,
            description: "The account ID (default 7 to inspect newAccount endpoint)"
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
                    success: { type: "boolean", example: true },
                    data: {
                      type: "object",
                      properties: {
                        account_id: { type: "number", example: 1 },
                        user_id: { type: "number", example: 101 },
                        property_address: { type: "string", example: "123 Main St, Springfield" },
                        account_number: { type: "string", example: "ACC-001" },
                        balance: { type: "number", example: 1250.50 },
                        due_date: { type: "string", format: "date", example: "2026-03-15" },
                        last_payment_date: { type: "string", format: "date", example: "2026-02-15" },
                        created_at: { type: "string", format: "date-time", example: "2026-01-01T00:00:00Z" }
                      }
                    }
                  }
                }
              }
            }
          },
          400: {
            description: "Invalid account ID",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: false },
                    error: { type: "string", example: "Invalid account ID parameter" }
                  }
                }
              }
            }
          },
          404: {
            description: "Account not found",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: false },
                    error: { type: "string", example: "Account not found" }
                  }
                }
              }
            }
          },
          500: {
            description: "Server error",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: false },
                    error: { type: "string", example: "Database connection failed" }
                  }
                }
              }
            }
          }
        }
      },
      delete: {
        tags: ["Accounts"],
        summary: "Delete specific account by account ID",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
            example: 7,
            description: "The account ID to delete"
          }
        ],
        responses: {
          200: {
            description: "Account deleted successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Account deleted successfully" }
                  }
                }
              }
            }
          },
          400: {
            description: "Invalid account ID",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: false },
                    error: { type: "string", example: "Invalid account ID parameter." }
                  }
                }
              }
            }
          },
          404: {
            description: "Account not found",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: false },
                    error: { type: "string", example: "Account not found" }
                  }
                }
              }
            }
          },
          500: {
            description: "Server error",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: false },
                    error: { type: "string", example: "Database connection failed" }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/accounts/accounts/{id}/payments": {
      get: {
        tags: ["Accounts"],
        summary: "Get payment history for a specific account",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
            example: 1,
            description: "The account ID"
          }
        ],
        responses: {
          200: {
            description: "Payment history for the account",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    count: { type: "number", example: 2 },
                    data: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          payment_id: { type: "number", example: 1 },
                          account_id: { type: "number", example: 1 },
                          amount: { type: "number", example: 500.00 },
                          payment_date: { type: "string", format: "date-time", example: "2026-02-26T23:26:45.962Z" },
                          payment_method: { type: "string", example: "Card" },
                          status: { type: "string", example: "SUCCESS" },
                          receipt_number: { type: "number", example: 1 }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          400: {
            description: "Invalid account ID",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: false },
                    error: { type: "string", example: "Invalid account ID parameter." }
                  }
                }
              }
            }
          },
          404: {
            description: "Account not found",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: false },
                    error: { type: "string", example: "Account not found" }
                  }
                }
              }
            }
          },
          500: {
            description: "Server error",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: false },
                    error: { type: "string", example: "Database connection failed" }
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  tags: [{ name: "Accounts", description: "Operations related to accounts" }]
};

export default accountsSwagger;
