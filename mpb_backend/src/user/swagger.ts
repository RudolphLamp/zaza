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
        summary: "Register a new user and generate OTP",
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
              "User registered; OTP generated and email send attempted. demoOtp is included only when NODE_ENV is not production.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "User registered successfully. OTP verification is required.",
                    },
                    user: { $ref: "#/components/schemas/PublicUser" },
                    demoOtp: {
                      type: "string",
                      example: "123456",
                      description:
                        "Present only in non-production environments for local testing.",
                    },
                  },
                },
              },
            },
          },
          400: { description: "Invalid input" },
          409: { description: "User already exists" },
          500: { description: "Email provider not configured" },
          502: { description: "Failed to send OTP email" },
        },
      },
    },
    "/api/users/verify-otp": {
      post: {
        tags: ["Users"],
        summary: "Verify registration OTP and activate user",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["south_african_id", "otp"],
                properties: {
                  south_african_id: { type: "string", example: "9001015001081" },
                  otp: { type: "string", example: "123456" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "OTP verified successfully" },
          400: { description: "Invalid or expired OTP" },
          404: { description: "User not found" },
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
          403: { description: "OTP required or account inactive" },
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
