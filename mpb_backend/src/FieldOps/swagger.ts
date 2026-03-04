import { group } from "node:console";
import { describe } from "node:test";
import { group_members } from "./data";

const fieldOpsSwagger = {
  tags: [{ name: "FieldOps", description: "Field Operations" }],
  paths: {
    "/api/field-ops/get-group-members": {
      post: {
        tags: ["FieldOps"],
        summary: "Gets a list of group member details by a list of sa_id_numbers. Can also filter by group_id if provided.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/GetGroupMembersRequest" },
            },
          },
        },
        responses: {
          200: { 
            description: "A list of group member objects",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/GetGroupMembersSuccessResponse" },
              },
            },
          },
          400: { description: "Missing or invalid request body",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          404: { description: "No workers found for the provided sa_id_numbers",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/field-ops/get-work-group": {
      post: {
        tags: ["FieldOps"],
        summary: "Get full work group details by group_id",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/GetWorkGroupRequest" },
            },
          },
        },
        responses: {
          200: {
            description: "Work group details retrieved successfully",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/GetWorkGroupSuccessResponse" },
              },
            },
          },
          400: {
            description: "Missing or invalid request body",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          404: {
            description: "Work group not found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },

    "/api/field-ops/update-work-group-status": {
      post: {
        tags: ["FieldOps"],
        summary: "Update the active status of a work group",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/UpdateWorkGroupStatusRequest" },
            },
          },
        },
        responses: {
          200: { 
            description: "Work group status updated successfully",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/UpdateWorkGroupStatusSuccessResponse" },
              },
            },
          },
          400: { description: "Invalid request body or missing required fields",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          404: { description: "Work group not found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/field-ops/submit-evidence": {
      post: {
        tags: ["FieldOps"],
        summary: "Submit evidence for Quality Check",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  sa_id_number: { type: "string", example: "123456789" },
                  evidence: {
                    type: "object",
                    required: ["notes", "image_base64"],
                    properties: {
                      group_id: { type: "integer", example: 201 },
                      notes: { type: "string", example: "Replaced the valve." },
                      image_base64: { type: "string", example: "data:image/jpeg;base64,..." },
                      uploaded_at: { type: "string", format: "date-time", example: "2024-06-01T12:00:00.000Z" },
                    },
                  }
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Confirmation of submission",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/UpdateWorkGroupStatusSuccessResponse" },
              },
            },
           },
          400: { description: "Invalid group_id or missing required fields in the request body",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
           },
          404: { description: "group not found" ,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },

    "/api/field-ops/update-worker-availability": {
      post: {
        tags: ["FieldOps"],
        summary: "Update a worker's availability status",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["sa_id_number", "availability"],
                properties: {
                  sa_id_number: { type: "string", example: "123456789" },
                  availability: { type: "string", enum: ["FREE", "BUSY", "ON_BREAK"], example: "FREE" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Worker availability updated successfully" ,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/UpdateWorkGroupStatusSuccessResponse" },
              },
            }
          },
          400: { description: "Invalid request body or missing required fields",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          404: { description: "Worker not found for the provided sa_id_number",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },

    "/api/field-ops/get-group-member-notifications": {
      post: {
        tags: ["FieldOps"],
        summary: "Get notifications for a worker",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["sa_id_number"],
                properties: {
                  sa_id_number: { type: "string", example: "123456789" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "A list of notification objects" ,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["status", "data"],
                  properties: {
                    status: { type: "string", example: "success" },
                    data: { type: "array", items: { type: "object" }, example: [{ message: "Work order 101 is pending QC.", timestamp: "2024-01-01T12:00:00Z" }] },
                  },
                },
              },
            },
          },
          404: { description: "Worker not found for the provided sa_id_number",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          400: { description: "Invalid sa_id_number",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/field-ops/assign-unassign-equipment": {
      post: {
        tags: ["FieldOps"],
        summary: "Assign or unassign equipment to a work group",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["group_id", "equip_id", "sa_id_number"],
                properties: {
                  group_id: { type: "integer", example: 201 },
                  equip_id: { type: "integer", example: 501 },
                  sa_id_number: { type: "string", example: "123456789", describe: "The ID number of the worker to whom equipment is assigned or unassigned." },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Equipment assignment updated successfully",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/UpdateWorkGroupStatusSuccessResponse" },
              },
            }
          },
          400: { description: "Invalid request body or missing required fields",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          404: { description: "Work group or equipment not found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/field-ops/assign-unassign-vehicle": {
      post: {
        tags: ["FieldOps"],
        summary: "Assign or unassign a vehicle to a work group",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["group_id", "vehicle_reg", "sa_id_number"],
                properties: {
                  group_id: { type: "integer", example: 201 },
                  vehicle_reg: { type: "string", example: "ABC123" },
                  sa_id_number: { type: "string", example: "123456789", describe: "The ID number of the worker to whom the vehicle is assigned or unassigned." },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Vehicle assignment updated successfully",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/UpdateWorkGroupStatusSuccessResponse" },
              },
            }
          },
          400: { description: "Invalid request body or missing required fields",
            content: {
              "application/json": { 
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          404: { description: "Work group or vehicle not found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },

    "/api/field-ops/sync": {
      post: {
        tags: ["FieldOps"],
        summary: "Synchronize offline updates from a client",
        description:
          "May need to be updated but this can be moved to the front end side. Receives a batch of offline updates (e.g., status changes, evidence submission), applies them, and returns which updates succeeded/failed.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["worker_id", "updates"],
                properties: {
                  worker_id: { type: "integer", example: 1 },
                  updates: {
                    type: "array",
                    items: {
                      type: "object",
                      required: ["work_order_id", "action", "payload"],
                      properties: {
                        local_id: { type: "string", description: "Client-side tracking ID (optional)" },
                        work_order_id: { type: "integer", example: 101 },
                        action: { type: "string", enum: ["UPDATE_STATUS", "SUBMIT_EVIDENCE"] },
                        payload: { type: "object" },
                      },
                    },
                    example: [
                      {
                        local_id: "temp-1",
                        work_order_id: 101,
                        action: "UPDATE_STATUS",
                        payload: { status: "PENDING_QC" },
                      },
                      {
                        local_id: "temp-2",
                        work_order_id: 102,
                        action: "SUBMIT_EVIDENCE",
                        payload: { notes: "Fixed.", image_base64: null },
                      },
                    ],
                  },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Sync process result (processed_ids + failed_ids)" },
          400: { description: "Invalid sync payload" },
        },
      },
    },
  },
  components: {
    schemas: {
      GetGroupMembersRequest: {
        type: "object",
        required: ["sa_id_numbers"],
        properties: {
          sa_id_numbers: { type: "array", items: { type: "integer" }, example: [123456789, 987654321] },
          group_id: { type: "integer", example: 101 },
        },
      },
      GroupMember: {
        type: "object",
        required: ["sa_id_number", "firstName", "lastName", "availability", "skill_type"],
        properties: {
          sa_id_number: { type: "integer", example: 123456789 },
          firstName: { type: "string", example: "John" },
          lastName: { type: "string", example: "Doe" },
          role: { type: "string", example: "Technician" },
          availability: { type: "string", example: "FREE" },
          skill_type: { type: "string", example: "Electrical" },
          group_id: { type: "integer", example: 101 },
        },
      },
      GetGroupMembersSuccessResponse: {
        type: "object",
        required: ["status", "data"],
        properties: {
          status: { type: "string", example: "success" },
          data: { type: "array", items: { $ref: "#/components/schemas/GroupMember" } },
        },
      },
      GetWorkGroupRequest: {
        type: "object",
        required: ["group_id"],
        properties: {
          group_id: { type: "integer", example: 201 },
        },
      },
      WorkOrder: {
        type: "object",
        required: ["work_order_id", "status", "priority", "created_at", "fault", "category"],
        properties: {
          work_order_id: { type: "integer", example: 101 },
          status: { type: "string", example: "PENDING" },
          priority: { type: "string", example: "HIGH" },
          created_at: { type: "string", format: "date-time", example: "2024-06-01T10:00:00.000Z" },
          fault: {
            type: "object",
            required: ["location", "description", "fault_type", "reported_at"],
            properties: {
              location: {
                type: "object",
                required: ["address", "gps"],
                properties: {
                  address: { type: "string", example: "42 Main St, Pretoria" },
                  gps: {
                    type: "object",
                    required: ["lat", "lng"],
                    properties: {
                      lat: { type: "number", example: -25.7479 },
                      lng: { type: "number", example: 28.2293 },
                    },
                  },
                },
              },
              description: { type: "string", example: "Burst pipe causing flooding" },
              fault_type: { type: "string", example: "Water" },
              reported_at: { type: "string", format: "date-time", example: "2024-06-01T10:00:00.000Z" },
            },
          },
          category: { type: "string", example: "Water Maintenance" },
        },
      },
      Equipment: {
        type: "object",
        required: ["equip_id", "name", "category", "status", "department"],
        properties: {
          equip_id: { type: "integer", example: 501 },
          name: { type: "string", example: "Excavator" },
          category: { type: "string", example: "Heavy Machinery" },
          status: { type: "string", example: "AVAILABLE" },
          department: { type: "string", example: "Roads" },
          group_id: { type: "integer", nullable: true, example: 201 },
        },
      },
      Vehicle: {
        type: "object",
        required: ["vehicle_reg", "make", "model", "colors", "status", "department"],
        properties: {
          vehicle_reg: { type: "string", example: "ABC123" },
          make: { type: "string", example: "Toyota" },
          model: { type: "string", example: "Hilux" },
          colors: { type: "array", items: { type: "string" }, example: ["White"] },
          status: { type: "string", example: "AVAILABLE" },
          department: { type: "string", example: "Roads" },
          group_id: { type: "integer", nullable: true, example: 201 },
        },
      },
      Evidence: {
        type: "object",
        required: ["group_id", "image_base64", "notes", "uploaded_at"],
        properties: {
          group_id: { type: "integer", example: 201 },
          image_base64: { type: "string", example: "data:image/jpeg;base64,..." },
          notes: { type: "string", example: "Replaced damaged pipe section" },
          uploaded_at: { type: "string", format: "date-time", example: "2024-06-01T12:00:00.000Z" },
        },
      },
      WorkGroup: {
        type: "object",
        required: ["group_id", "work_order", "assigned_workers"],
        properties: {
          group_id: { type: "integer", example: 201 },
          work_order: { $ref: "#/components/schemas/WorkOrder" },
          assigned_workers: { type: "array", items: { $ref: "#/components/schemas/GroupMember" } },
          assigned_equipment: { type: "array", items: { $ref: "#/components/schemas/Equipment" } },
          assigned_vehicles: { type: "array", items: { $ref: "#/components/schemas/Vehicle" } },
          evidence_docs: { $ref: "#/components/schemas/Evidence" },
          active: { type: "boolean", example: true },
        },
      },
      GetWorkGroupSuccessResponse: {
        type: "object",
        required: ["status", "data"],
        properties: {
          status: { type: "string", example: "success" },
          data: { $ref: "#/components/schemas/WorkGroup" },
        },
      },
      ErrorResponse: {
        type: "object",
        required: ["status", "error"],
        properties: {
          status: { type: "string", example: "error" },
          error: { type: "string", example: "An error message" },
        },
      },
      UpdateWorkGroupStatusRequest: {
        type: "object",
        required: ["group_id", "active"],
        properties: {
          group_id: { type: "integer", example: 101 },
          active: { type: "boolean", example: true },
        },
      },
      UpdateWorkGroupStatusSuccessResponse: {
        type: "object",
        required: ["status", "message"],
        properties: {
          status: { type: "string", example: "success" },
        },
      },
    },
  },
};

export default fieldOpsSwagger;