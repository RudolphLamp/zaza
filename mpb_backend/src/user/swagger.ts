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
    "/api/users/verify-id": {
      post: {
        tags: ["Users"],
        summary: "Verify if a South African ID exists in the system",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["south_african_id"],
                properties: {
                  south_african_id: { type: "string", example: "9001015001081" },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "User exists",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: { type: "string", example: "User exists" }
                  }
                }
              }
            }
          },
          400: { description: "Invalid ID format or missing field" },
          404: { description: "User not found" },
          429: { description: "Too many requests" },
        },
      },
    },
    "/api/users/reset-password": {
      post: {
        tags: ["Users"],
        summary: "Reset user password via South African ID",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["south_african_id", "password"],
                properties: {
                  south_african_id: { type: "string", example: "9001015001081" },
                  password: { type: "string", format: "password", example: "NewStrongP@ss2" },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "Password updated successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: { type: "string", example: "Password updated successfully" }
                  }
                }
              }
            }
          },
          400: { description: "Invalid ID format, missing field, or weak password" },
          404: { description: "User not found" },
          429: { description: "Too many requests" },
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
      get: {
        tags: ["Users"],
        summary: "Takes a JWT token and returns the User's first_name, last_name, phone_number, home_address and email.",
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
            description: "Profile fields retrieved successfully",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/UserProfile" }
              }
            }
          },
          401: {
            description: "JWT authentication failed",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    error: { type: "string" }
                  }
                },
                examples: {
                  missingToken: {
                    summary: "Missing token",
                    value: { error: "Missing access_token in request body" }
                  },
                  expiredToken: {
                    summary: "Expired token",
                    value: { error: "The access token has expired" }
                  },
                  invalidToken: {
                    summary: "Invalid token",
                    value: { error: "Invalid token type or missing token" }
                  }
                }
              }
            }
          },
          404: { description: "User with these credentials not found" },
          500: { description: "Failed to retrieve profile" }
        }
      }
    },

    "/api/users/update-profile": {
      put: {
        tags: ["Users"],
        summary: "Updates the authenticated user's profile",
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
          200: {
            description: "Profile updated successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: { type: "string" },
                    user: {
                      $ref: "#/components/schemas/UserProfile"
                    }
                  },
                  required: ["message", "user"]
                },
                example: {
                  message: "Profile updated successfully"
                }
              }
            }
          },
          400: {
            description: "Invalid input or no fields to update",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    error: { type: "string" }
                  }
                }, //  "Invalid token type or missing token" "The access token has expired" 
                examples: {
                  noFieldsToUpdate: {
                    summary: "No fields to update",
                    value: { error: "No field has been provided for update. At least one of first_name, last_name, email, phone_number or home_address must be provided." }
                  },
                  invalidFirstName: {
                    summary: "Invalid first_name field",
                    value: { error: "Invalid first_name. Cannot contain special characters." }
                  },
                  invalidLastName: {
                    summary: "Invalid last_name field",
                    value: { error: "Invalid last_name. Cannot contain special characters." }
                  },
                  invalidEmail: {
                    summary: "Invalid email field",
                    value: { error: "Invalid email format. Must be in the format example@domain.com" }
                  },
                  invalidPhoneNumber: {
                    summary: "Invalid phone_number field",
                    value: { error: "Invalid phone_number format. Must be 10 digits in length with characters 0-9" }
                  },
                }
              }
            }
          },
          401: {
            description: "JWT authentication failed",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    error: { type: "string" }
                  }
                }, //  "Invalid token type or missing token" "The access token has expired" 
                examples: {
                  missingToken: {
                    summary: "Missing token",
                    value: { error: "Missing access_token in request body" }
                  },
                  expiredToken: {
                    summary: "Expired token",
                    value: { error: "The access token has expired" }
                  },
                  invalidToken: {
                    summary: "Invalid token",
                    value: { error: "Invalid token type or missing token" }
                  }
                }
              }
            }
          },
          404: { description: "User with these credentials not found" },
          409: { description: "User with this email already exists" },
          500: { description: "Profile update failed" }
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

      UserProfile: {
        type: "object",
        properties: {
          first_name: { type: "string" },
          last_name: { type: "string" },
          email: { type: "string", format: "email" },
          phone_number: { type: "string", nullable: true },
          home_address: { type: "string", nullable: true }
        },
        required: [
          "first_name",
          "last_name",
          "email",
          "phone_number",
          "home_address"
        ]
      },
    },
  },
  tags: [{ name: "Users", description: "User and authentication operations" }],
};

export default userSwagger;
