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
    "/api/users/admin/list": {
      get: {
        tags: ["Users"],
        summary: "Admin: retrieve users for admin management",
        description:
          "Requires an admin access token. Returns admin-facing user fields including roles and last login timestamp.",
        parameters: [
          {
            in: "header",
            name: "Authorization",
            required: true,
            schema: { type: "string" },
            description: "Bearer access token. Example: Bearer <accessToken>",
          },
        ],
        responses: {
          200: {
            description: "Admin user list",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/AdminUsersListResponse" },
              },
            },
          },
          401: { description: "Unauthorized" },
          403: { description: "Forbidden" },
          500: { description: "Failed to fetch admin users" },
        },
      },
    },
    "/api/users/admin/{southAfricanId}/role": {
      patch: {
        tags: ["Users"],
        summary: "Admin: update a user's role",
        description:
          "Requires an admin access token. Replaces target user's role assignment with the provided role.",
        parameters: [
          {
            in: "header",
            name: "Authorization",
            required: true,
            schema: { type: "string" },
            description: "Bearer access token. Example: Bearer <accessToken>",
          },
          {
            in: "path",
            name: "southAfricanId",
            required: true,
            schema: { type: "string", example: "9001015001081" },
            description: "Target user's South African ID (13 digits)",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/AdminRoleUpdateRequest" },
            },
          },
        },
        responses: {
          200: {
            description: "User role updated successfully",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/AdminRoleUpdateResponse" },
              },
            },
          },
          400: { description: "Invalid south_african_id format, missing role, or invalid role" },
          401: { description: "Unauthorized" },
          403: { description: "Forbidden" },
          404: { description: "User not found" },
          500: { description: "Failed to update user role" },
        },
      },
    },
    "/api/users/admin/{southAfricanId}/status": {
      patch: {
        tags: ["Users"],
        summary: "Admin: update a user's account status",
        description:
          "Requires an admin access token. Supported status values are limited by backend implementation.",
        parameters: [
          {
            in: "header",
            name: "Authorization",
            required: true,
            schema: { type: "string" },
            description: "Bearer access token. Example: Bearer <accessToken>",
          },
          {
            in: "path",
            name: "southAfricanId",
            required: true,
            schema: { type: "string", example: "9001015001081" },
            description: "Target user's South African ID (13 digits)",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/AdminStatusUpdateRequest" },
            },
          },
        },
        responses: {
          200: {
            description: "User status updated successfully",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/AdminStatusUpdateResponse" },
              },
            },
          },
          400: { description: "Invalid south_african_id format or invalid status value" },
          401: { description: "Unauthorized" },
          403: { description: "Forbidden" },
          404: { description: "User not found" },
          500: { description: "Failed to update user status" },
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
                required: ["email", "password", "recaptchaToken"],
                properties: {
                  email: { type: "string", format: "email", example: "sarah@example.com" },
                  password: { type: "string", format: "password", example: "StrongP@ss1" },
                  recaptchaToken: { type: "string", description: "reCAPTCHA token from client-side verification", example: "03AGdBq24b..."}
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Login successful" },
          400: { description: "Invalid input or missing fields" },
          401: { description: "Unauthorised: Invalid credentials or recaptcha failed" },
          403: { description: "Account inactive" },
        },
      },
    },
    "/api/users/verify-id": {
      post: {
        tags: ["Users"],
        summary: "Validate South African ID format and reset-flow eligibility",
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
            description: "Verification request accepted",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "If the ID is registered, you may proceed to set a new password."
                    },
                    can_proceed: { type: "boolean", example: true }
                  }
                }
              }
            }
          },
          400: { description: "Invalid ID format or missing field" },
          429: { description: "Too many requests" },
          500: { description: "Failed to verify ID" },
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
          500: { description: "Password reset failed" },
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
    "/api/users/activity-history": {
      get: {
        tags: ["Users"],
        summary: "Retrieve user's account activity history",
        description:
          "Requires a valid access token. Returns account-related activity items for the authenticated user only.",
        parameters: [
          {
            in: "header",
            name: "Authorization",
            required: true,
            schema: { type: "string" },
            description: "Bearer access token. Example: Bearer <accessToken>",
          },
          {
            in: "query",
            name: "limit",
            required: false,
            schema: { type: "integer", minimum: 1, maximum: 50, default: 20 },
            description: "Maximum number of activity items to return",
          },
          {
            in: "query",
            name: "skip",
            required: false,
            schema: { type: "integer", minimum: 0, default: 0 },
            description: "Number of activity items to skip",
          },
        ],
        responses: {
          200: {
            description: "A list of recent account activities",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    status: { type: "string", example: "success" },
                    data: {
                      type: "array",
                      items: {
                        type: "object",
                        required: ["id", "action", "description", "performedAt"],
                        properties: {
                          id: { type: "integer", example: 101 },
                          action: { type: "string", example: "PROFILE_UPDATED" },
                          description: { type: "string", example: "Profile details were updated" },
                          performedAt: { type: "string", format: "date-time", example: "2026-03-30T10:15:00.000Z"},
                          actor: { type: "string", example: "Jane Doe" },
                          status: { type: "string", enum: ["ok", "failed"], example: "ok" },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          401: { description: "Unauthorized - Missing or invalid token" },
          500: { description: "Failed to retrieve activity history" },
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

    "/api/users/linked": {
      get: {
        tags: ["Users"],
        summary: "Get all linked municipal accounts for authenticated user",
        parameters: [
          {
            in: "header",
            name: "Authorization",
            required: true,
            schema: { type: "string" },
            description: "Bearer access token",
          }
        ],
        responses: {
          200: {
            description: "Linked municipal accounts retrieved",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    data: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          account_id: { type: "number" },
                          user_id: { type: "number" },
                          property_address: { type: "string" },
                          account_number: { type: "string" }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          401: { description: "Unauthorized" },
          500: { description: "Server error" }
        }
      }
    },

    "/api/users/link": {
      post: {
        tags: ["Users"],
        summary: "Link a municipal account to authenticated user",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  account_id: { type: "number" },
                  account_number: { type: "string" }
                },
                oneOf: [{ required: ["account_id"] }, { required: ["account_number"] }]
              }
            }
          }
        },
        parameters: [
          {
            in: "header",
            name: "Authorization",
            required: true,
            schema: { type: "string" },
            description: "Bearer access token",
          }
        ],
        responses: {
          201: {
            description: "Account linked successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Municipal account linked successfully" },
                    data: { type: "object" }
                  }
                }
              }
            }
          },
          200: {
            description: "Existing link reactivated",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Existing account link reactivated" },
                    data: { type: "object" }
                  }
                }
              }
            }
          },
          400: { description: "Invalid input" },
          401: { description: "Unauthorized" },
          403: { description: "Municipal account is already linked to another user" },
          404: { description: "Municipal account not found" },
          409: { description: "Duplicate link" },
          500: { description: "Server error" }
        }
      }
    },

    "/api/users/unlink/{accountId}": {
      delete: {
        tags: ["Users"],
        summary: "Unlink a previously linked municipal account",
        parameters: [
          {
            in: "header",
            name: "Authorization",
            required: true,
            schema: { type: "string" },
            description: "Bearer access token",
          },
          {
            in: "path",
            name: "accountId",
            required: true,
            schema: { type: "number" },
            description: "Municipal account ID to unlink"
          }
        ],
        responses: {
          200: { description: "Account unlinked successfully" },
          400: { description: "Invalid accountId parameter" },
          401: { description: "Unauthorized" },
          404: { description: "Linked account not found" },
          500: { description: "Server error" }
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
      AdminUserListItem: {
        type: "object",
        properties: {
          south_african_id: { type: "string", example: "9001015001081" },
          first_name: { type: "string", example: "Sarah" },
          last_name: { type: "string", example: "Mbeki" },
          email: { type: "string", format: "email", example: "sarah@example.com" },
          roles: {
            type: "array",
            items: { type: "string" },
            example: ["Admin"],
          },
          account_status: { type: "string", nullable: true, example: "active" },
          created_at: { type: "string", format: "date-time", nullable: true },
          last_login_at: { type: "string", format: "date-time", nullable: true },
        },
        required: [
          "south_african_id",
          "first_name",
          "last_name",
          "email",
          "roles",
          "account_status",
          "created_at",
          "last_login_at",
        ],
      },
      AdminUsersListResponse: {
        type: "object",
        properties: {
          users: {
            type: "array",
            items: { $ref: "#/components/schemas/AdminUserListItem" },
          },
        },
        required: ["users"],
      },
      AdminRoleUpdateRequest: {
        type: "object",
        required: ["role"],
        properties: {
          role: { type: "string", example: "Resident" },
        },
      },
      AdminStatusUpdateRequest: {
        type: "object",
        required: ["status"],
        properties: {
          status: {
            type: "string",
            enum: ["active", "suspended"],
            example: "suspended",
          },
        },
      },
      AdminRoleUpdateResponse: {
        type: "object",
        properties: {
          message: { type: "string", example: "User role updated successfully" },
          user: {
            type: "object",
            properties: {
              south_african_id: { type: "string", example: "9001015001081" },
              first_name: { type: "string", example: "Sarah" },
              last_name: { type: "string", example: "Mbeki" },
              email: { type: "string", format: "email", example: "sarah@example.com" },
              roles: {
                type: "array",
                items: { type: "string" },
                example: ["Resident"],
              },
              updated_at: { type: "string", format: "date-time", nullable: true },
            },
            required: [
              "south_african_id",
              "first_name",
              "last_name",
              "email",
              "roles",
              "updated_at",
            ],
          },
        },
        required: ["message", "user"],
      },
      AdminStatusUpdateResponse: {
        type: "object",
        properties: {
          message: { type: "string", example: "User status updated successfully" },
          user: {
            type: "object",
            properties: {
              south_african_id: { type: "string", example: "9001015001081" },
              first_name: { type: "string", example: "Sarah" },
              last_name: { type: "string", example: "Mbeki" },
              email: { type: "string", format: "email", example: "sarah@example.com" },
              account_status: { type: "string", nullable: true, example: "suspended" },
              updated_at: { type: "string", format: "date-time", nullable: true },
            },
            required: [
              "south_african_id",
              "first_name",
              "last_name",
              "email",
              "account_status",
              "updated_at",
            ],
          },
        },
        required: ["message", "user"],
      },
    },
  },
  tags: [{ name: "Users", description: "User and authentication operations" }],
};

export default userSwagger;
