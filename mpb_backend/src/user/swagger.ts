const userSwagger = {
  paths: {
    "/api/users": {
      get: {
        tags: ["Users"],
        summary: "Retrieve users (safe fields only)",
        responses: {
          200: {
            description: "List of users",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/PublicUser" },
                },
              },
            },
          },
        },
      },
    },
    "/api/users/register": {
      post: {
        tags: ["Users"],
        summary: "Register a new user",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: [
                  "south_african_id",
                  "first_name",
                  "last_name",
                  "email",
                  "password",
                ],
                properties: {
                  south_african_id: { type: "string", example: "9001015001081" },
                  first_name: { type: "string", example: "Sarah" },
                  last_name: { type: "string", example: "Mbeki" },
                  email: { type: "string", format: "email", example: "sarah@example.com" },
                  password: { type: "string", format: "password", example: "StrongP@ss1" },
                  phone_number: { type: "string", example: "0821234567" },
                  home_address: { type: "string", example: "123 Silver Lakes, Pretoria" },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description:
              "User registered and activated successfully.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "User registered successfully.",
                    },
                    user: { $ref: "#/components/schemas/PublicUser" },
                  },
                },
              },
            },
          },
          400: { description: "Invalid input" },
          409: { description: "User already exists" },
          500: { description: "Registration failed" },
        },
      },
    },
    "/api/users/verify-otp": {
      post: {
        tags: ["Users"],
        summary: "OTP verification endpoint (disabled for Demo 1)",
        responses: {
          410: { description: "OTP disabled for Demo 1 (OTP_DISABLED)" },
        },
      },
    },
    "/api/users/login": {
      post: {
        tags: ["Users"],
        summary: "Authenticate user and issue access/refresh tokens",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", format: "email", example: "sarah@example.com" },
                  password: { type: "string", format: "password", example: "StrongP@ss1" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Login successful" },
          401: { description: "Invalid credentials" },
          403: { description: "Account inactive" },
        },
      },
    },
    "/api/users/new-token": {
      post: {
        tags: ["Users"],
        summary: "Issue a new access token from refresh token",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["refreshToken"],
                properties: {
                  refreshToken: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Access token issued" },
          401: { description: "Invalid or expired refresh token" },
        },
      },
    },
    "/api/users/logout": {
      delete: {
        tags: ["Users"],
        summary: "Invalidate refresh token and logout",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["refreshToken"],
                properties: {
                  refreshToken: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Logout successful" },
          401: { description: "Invalid refresh token" },
        },
      },
    },

    "/api/users/get-profile": {
      post: {
        tags: ["Users"],
        summary: "Get the authenticated user's profile",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["access_token"],
                properties: {
                  access_token: {
                    type: "string",
                    example: "eyJhbGciOiJIUzI1NiIs..."
                  }
                }
              }
            }
          }
        },
        responses: {
          200: {
            description: "Profile retrieved successfully",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/PublicUser" }
              }
            }
          },
          401: { description: "Unauthorized" },
          404: { description: "User not found" }
        }
      }
    },

    "/api/users/update-profile": {
      put: {
        tags: ["Users"],
        summary: "Update the authenticated user's profile",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["access_token"],
                properties: {
                  access_token: {
                    type: "string",
                    example: "eyJhbGciOiJIUzI1NiIs..."
                  },
                  first_name: { type: "string" },
                  last_name: { type: "string" },
                  email: { type: "string", format: "email" },
                  phone_number: { type: "string" },
                  home_address: { type: "string" }
                }
              }
            }
          }
        },
        responses: {
          200: { description: "Profile updated successfully" },
          400: { description: "Invalid input" },
          401: { description: "Unauthorized" },
          404: { description: "User not found" },
          409: { description: "Email already in use" }
        }
      }
    },
  },
  components: {
    schemas: {
      PublicUser: {
        type: "object",
        properties: {
          south_african_id: { type: "string" },
          first_name: { type: "string" },
          last_name: { type: "string" },
          email: { type: "string", format: "email" },
          phone_number: { type: "string", nullable: true },
          home_address: { type: "string", nullable: true },
          status: { type: "string", nullable: true },
          created_at: { type: "string", format: "date-time", nullable: true },
          updated_at: { type: "string", format: "date-time", nullable: true },
        },
      },
    },
  },
  tags: [{ name: "Users", description: "User and authentication operations" }],
};

export default userSwagger;
