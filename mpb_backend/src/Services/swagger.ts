const servicesSwagger = {
    paths: {
        /*
        *   FAULT HANDLING ENDPOINTS
        */
        "/api/services/faults": {
            get: {
                tags: ["Services"],
                summary: "Get all faults.",
                description: "Returns all the faults in the database.",
                operationId: "get_all_faults",
                responses: {
                    200: {
                        description: "Successfully returns the faults.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "array",
                                    items: {
                                        type: "object",
                                        properties: {
                                            faultId: {
                                                type: "integer",
                                                example: 1
                                            },
                                            refNum: {
                                                type: "string",
                                                example: "aB3kD9mNpQr2xYz"
                                            },
                                            user_id: {
                                                type: "integer",
                                                example: 2
                                            },
                                            parent_category: {
                                                type: "string",
                                                example: "Water"
                                            },
                                            subcategory_name: {
                                                type: "string",
                                                example: "Burst Pipe"
                                            },
                                            title: {
                                                type: "string",
                                                example: "Pipe burst on Main St"
                                            },
                                            priority: {
                                                type: "string",
                                                example: "HIGH"
                                            },
                                            status: {
                                                type: "string",
                                                example: "In Progress"
                                            },
                                            default_priority: {
                                                type: "string",
                                                example: "HIGH"
                                            },
                                            latitude: {
                                                type: "number",
                                                format: "float",
                                                example: -25.7479
                                            },
                                            longitude: {
                                                type: "number",
                                                format: "float",
                                                example: 28.2293
                                            },
                                            address: {
                                                type: "string",
                                                example: "123 Main St, Pretoria"
                                            },
                                            createdAt: {
                                                type: "string",
                                                format: "date-time",
                                                example: "2026-04-05T08:15:00:000Z"
                                            },
                                            updatedAt: {
                                                type: "string",
                                                format: "date-time",
                                                example: "2026-05-07T10:16:00:000Z"
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    },
                    500: {
                        description: "Failed to retrieve the faults.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Failed to retrieve faults"
                                        },
                                        error: {
                                            type: "string",
                                            example: "Internal server error."
                                        }
                                    }
                                }
                            }
                        }
                    }
                },
            },
            post: {
                tags: ["Services"],
                summary: "Create a new fault.",
                description: "Inserts a new fault record into the database.",
                operationId: "create_fault",
                requestBody: {
                    required: true,
                    content: {
                        'application/x-www-form-urlencoded': {
                            schema: {
                                type: 'object',
                                properties: {
                                    user_id: {
                                        type: 'integer',
                                        example: 2
                                    },
                                    parent_category: {
                                        type: "string",
                                        example: "Water"
                                    },
                                    subcategory_name: {
                                        type: "string",
                                        example: "Burst Pipe"
                                    },
                                    title: {
                                        type: "string",
                                        example: "Burst pipe on Lynnwood Rd"
                                    },
                                    description: {
                                        type: "string",
                                        example: "Water flooding the road"
                                    },
                                    priority: {
                                        type: "string",
                                        example: "HIGH"
                                    },
                                    address: {
                                        type: "string",
                                        example: "123 Main St, Pretoria"
                                    },
                                },
                                required: ['user_id', 'parent_category', 'subcategory_name', 'title', 'description', 'priority', 'address']
                            }
                        }
                    }
                },
                responses: {
                    201: {
                        description: "Successfully returns the fault ",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        faultId: {
                                            type: "integer",
                                            example: 1
                                        },
                                        refNum: {
                                            type: "string",
                                            example: "aB3kD9mNpQr2xYz"
                                        },
                                        user_id: {
                                            type: "integer",
                                            example: 2
                                        },
                                        parent_category: {
                                            type: "string",
                                            example: "Water"
                                        },
                                        subcategory_name: {
                                            type: "string",
                                            example: "Burst Pipe"
                                        },
                                        title: {
                                            type: "string",
                                            example: "Pipe burst on Main St"
                                        },
                                        description: {
                                            type: "string",
                                            example: "Water flooding the pavement."
                                        },
                                        priority: {
                                            type: "string",
                                            example: "HIGH"
                                        },
                                        status: {
                                            type: "string",
                                            example: "In Progress"
                                        },
                                        gps_id: {
                                            type: "integer",
                                            example: 4
                                        },
                                        createdAt: {
                                            type: "string",
                                            format: "date-time",
                                            example: "2026-04-05T08:15:00:000Z"
                                        },
                                        updatedAt: {
                                            type: "string",
                                            format: "date-time",
                                            example: "2026-05-07T10:16:00:000Z"
                                        },
                                        resolved_at: {
                                            type: "string",
                                            format: "date-time",
                                            example: "2026-05-07T10:16:00:000Z"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    400: {
                        description: "No location data provided.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "A fault must have a gps_id or location data (address and/or coordinates)"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    500: {
                        description: "Failed to create the fault.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Failed to create fault"
                                        },
                                        error: {
                                            type: "string",
                                            example: "Internal server error."
                                        }
                                    }
                                }
                            }
                        }
                    }
                },
            }
        },
        "/api/services/faults/:fault_id": {
            get: {
                tags: ["Services"],
                summary: "Get a specific fault.",
                description: "Returns a specific fault using its fault_id.",
                operationId: "get_fault_by_id",
                parameters: [{
                    name: "fault_id",
                    in: "path",
                    required: true,
                    schema: {
                        type: "integer",
                        example: 6
                    }
                }],
                responses: {
                    200: {
                        description: "Successfully returns the fault ",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        faultId: {
                                            type: "integer",
                                            example: 1
                                        },
                                        refNum: {
                                            type: "string",
                                            example: "aB3kD9mNpQr2xYz"
                                        },
                                        user_id: {
                                            type: "integer",
                                            example: 2
                                        },
                                        parent_category: {
                                            type: "string",
                                            example: "Water"
                                        },
                                        subcategory_name: {
                                            type: "string",
                                            example: "Burst Pipe"
                                        },
                                        title: {
                                            type: "string",
                                            example: "Pipe burst on Main St"
                                        },
                                        description: {
                                            type: "string",
                                            example: "Water flooding the pavement."
                                        },
                                        priority: {
                                            type: "string",
                                            example: "HIGH"
                                        },
                                        status: {
                                            type: "string",
                                            example: "In Progress"
                                        },
                                        default_priority: {
                                            type: "string",
                                            example: "HIGH"
                                        },
                                        department_assigned: {
                                            type: "string",
                                            example: "Water & Sanitation"
                                        },
                                        latitude: {
                                            type: "number",
                                            format: "float",
                                            example: -25.7479
                                        },
                                        longitude: {
                                            type: "number",
                                            format: "float",
                                            example: 28.2293
                                        },
                                        address: {
                                            type: "string",
                                            example: "123 Main St, Pretoria"
                                        },
                                        createdAt: {
                                            type: "string",
                                            format: "date-time",
                                            example: "2026-04-05T08:15:00:000Z"
                                        },
                                        updatedAt: {
                                            type: "string",
                                            format: "date-time",
                                            example: "2026-05-07T10:16:00:000Z"
                                        },
                                        resolved_at: {
                                            type: "string",
                                            format: "date-time",
                                            example: "2026-05-07T10:16:00:000Z"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    404: {
                        description: "Requested fault not found.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Fault not found"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    500: {
                        description: "Failed to retrieve the faults.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Failed to retrieve fault"
                                        },
                                        error: {
                                            type: "string",
                                            example: "Internal server error."
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            },
            put: {
                tags: ["Services"],
                summary: "Updates an existing fault.",
                description: "Updates a fault record in the database.",
                operationId: "update_fault",
                parameters: [{
                    name: "fault_id",
                    in: "path",
                    required: true,
                    schema: {
                        type: "integer",
                        example: 3
                    }
                }],
                requestBody: {
                    required: true,
                    content: {
                        'application/x-www-form-urlencoded': {
                            schema: {
                                type: 'object',
                                properties: {
                                    title: {
                                        type: "string",
                                        example: "Burst pipe on Lynnwood Rd"
                                    },
                                    description: {
                                        type: "string",
                                        example: "Water flooding the road"
                                    },
                                    priority: {
                                        type: "string",
                                        example: "HIGH"
                                    },
                                    status: {
                                        type: "string",
                                        example: "In progress"
                                    },
                                    parent_category: {
                                        type: "string",
                                        example: "Water"
                                    },
                                    subcategory_name: {
                                        type: "string",
                                        example: "Burst Pipe"
                                    }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: "Successfully updated the fault ",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        faultId: {
                                            type: "integer",
                                            example: 1
                                        },
                                        refNum: {
                                            type: "string",
                                            example: "aB3kD9mNpQr2xYz"
                                        },
                                        user_id: {
                                            type: "integer",
                                            example: 2
                                        },
                                        parent_category: {
                                            type: "string",
                                            example: "Roads"
                                        },
                                        subcategory_name: {
                                            type: "string",
                                            example: "Pothole"
                                        },
                                        title: {
                                            type: "string",
                                            example: "More potholes on Main St"
                                        },
                                        description: {
                                            type: "string",
                                            example: "Roads are unusable"
                                        },
                                        priority: {
                                            type: "string",
                                            example: "HIGH"
                                        },
                                        status: {
                                            type: "string",
                                            example: "In Progress"
                                        },
                                        gps_id: {
                                            type: "integer",
                                            example: 4
                                        },
                                        createdAt: {
                                            type: "string",
                                            format: "date-time",
                                            example: "2026-04-05T08:15:00:000Z"
                                        },
                                        updatedAt: {
                                            type: "string",
                                            format: "date-time",
                                            example: "2026-05-07T10:16:00:000Z"
                                        },
                                        resolved_at: {
                                            type: "string",
                                            format: "date-time",
                                            example: "2026-05-07T10:16:00:000Z"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    404: {
                        description: "Fault not found.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Fault not found"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    500: {
                        description: "Failed to update the fault.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Failed to update fault"
                                        },
                                        error: {
                                            type: "string",
                                            example: "Internal server error."
                                        }
                                    }
                                }
                            }
                        }
                    }
                },
            },
            delete: {
                tags: ["Services"],
                summary: "Deletes an existing fault.",
                description: "Deletes a fault record in the database.",
                operationId: "delete_fault",
                parameters: [{
                    name: "fault_id",
                    in: "path",
                    required: true,
                    schema: {
                        type: "integer",
                        example: 3
                    }
                }],
                responses: {
                    200: {
                        description: "Fault deleted successfully.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "object",
                                            properties: {
                                                fault_id: {
                                                    type: "integer",
                                                    example: 3
                                                },
                                                ref_num: {
                                                    type: "string",
                                                    example: "aB3kD9mNpQr2xYz"
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    },
                    404: {
                        description: "Fault not found.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Fault not found"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    500: {
                        description: "Failed to delete the fault.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Failed to delete fault"
                                        },
                                        error: {
                                            type: "string",
                                            example: "Internal server error."
                                        }
                                    }
                                }
                            }
                        }
                    }
                },

            }
        },

        /*
        *   FAULT CATEGORY HANDLING ENDPOINTS
        */
        "/api/services/fault_categories": {
            get: {
                tags: ["Services"],
                summary: "Get all categories.",
                description: "Returns all the categories in the database.",
                operationId: "get_all_categories",
                responses: {
                    200: {
                        description: "Successfully returns the faults.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "array",
                                    items: {
                                        type: "object",
                                        properties: {
                                            parent_category: {
                                                type: "string",
                                                example: "Water"
                                            },
                                            subcategory_name: {
                                                type: "string",
                                                example: "Burst Pipe"
                                            },
                                            default_priority: {
                                                type: "string",
                                                example: "HIGH"
                                            },
                                            department_assigned: {
                                                type: "string",
                                                example: "Roads & Transport"
                                            },
                                            requires_field_work: {
                                                type: "boolean",
                                                example: true
                                            },
                                            active_status: {
                                                type: "boolean",
                                                example: true
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    },
                    500: {
                        description: "Failed to retrieve the categories.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Failed to retrieve categories"
                                        },
                                        error: {
                                            type: "string",
                                            example: "Internal server error."
                                        }
                                    }
                                }
                            }
                        }
                    }
                },
            },
            post: {
                tags: ["Services"],
                summary: "Create a new category.",
                description: "Inserts a new category record into the database.",
                operationId: "create_category",
                requestBody: {
                    required: true,
                    content: {
                        'application/x-www-form-urlencoded': {
                            schema: {
                                type: 'object',
                                properties: {
                                    parent_category: {
                                        type: "string",
                                        example: "Water"
                                    },
                                    subcategory_name: {
                                        type: "string",
                                        example: "Burst Pipe"
                                    },
                                    description: {
                                        type: "string",
                                        example: "A pipe that has burst and is causing water loss"
                                    },
                                    default_priority: {
                                        type: "string",
                                        example: "HIGH"
                                    },
                                    department_assigned: {
                                        type: "string",
                                        example: "A pipe that has burst and is causing water loss"
                                    },
                                    estimated_resolution_time: {
                                        type: "string",
                                        format: "time",
                                        example: "04:00:00"
                                    },
                                    requires_field_work: {
                                        type: "boolean",
                                        example: true
                                    }
                                },
                                required: ['parent_category', 'subcategory_name', 'description', 'default_priority', 'department_assigned', 'estimated_resolution_time', 'requires_field_work']
                            }
                        }
                    }
                },
                responses: {
                    201: {
                        description: "Successfully returns the faults.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        parent_category: {
                                            type: "string",
                                            example: "Water"
                                        },
                                        subcategory_name: {
                                            type: "string",
                                            example: "Burst Pipe"
                                        },
                                        description: {
                                            type: "string",
                                            example: "A pipe that has burst and is causing water loss"
                                        },
                                        default_priority: {
                                            type: "string",
                                            example: "HIGH"
                                        },
                                        department_assigned: {
                                            type: "string",
                                            example: "Roads & Transport"
                                        },
                                        estimated_resolution_time: {
                                            type: "string",
                                            format: "time",
                                            example: "04:00:00"
                                        },
                                        requires_field_work: {
                                            type: "boolean",
                                            example: true
                                        },
                                        active_status: {
                                            type: "boolean",
                                            example: true
                                        }
                                    }
                                }
                            }
                        }
                    },
                    500: {
                        description: "Failed to create the category.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Failed to create category"
                                        },
                                        error: {
                                            type: "string",
                                            example: "Internal server error."
                                        }
                                    }
                                }
                            }
                        }
                    }
                },
            }
        },
        "/api/services/fault_categories/:parent_category/:subcategory_name": {
            get: {
                tags: ["Services"],
                summary: "Get a specific category.",
                description: "Returns a specific category using ots parent_category and subcategory_name.",
                operationId: "get_category_by_id",
                parameters: [{
                    name: "parent_category",
                    in: "path",
                    required: true,
                    schema: {
                        type: "string",
                        example: "Water"
                    }
                },
                {
                    name: "subcategory_name",
                    in: "path",
                    required: true,
                    schema: {
                        type: "string",
                        example: "Burst Pipe"
                    }
                }],
                responses: {
                    200: {
                        description: "Successfully returns the faults.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        parent_category: {
                                            type: "string",
                                            example: "Water"
                                        },
                                        subcategory_name: {
                                            type: "string",
                                            example: "Burst Pipe"
                                        },
                                        description: {
                                            type: "string",
                                            example: "A pipe that has burst and is causing water loss"
                                        },
                                        default_priority: {
                                            type: "string",
                                            example: "HIGH"
                                        },
                                        department_assigned: {
                                            type: "string",
                                            example: "Roads & Transport"
                                        },
                                        estimated_resolution_time: {
                                            type: "string",
                                            format: "time",
                                            example: "04:00:00"
                                        },
                                        requires_field_work: {
                                            type: "boolean",
                                            example: true
                                        },
                                        active_status: {
                                            type: "boolean",
                                            example: true
                                        }
                                    }
                                }
                            }
                        }
                    },
                    404: {
                        description: "Requested category not found.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Category not found or inactive"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    500: {
                        description: "Failed to retrieve the category.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Failed to retrieve category"
                                        },
                                        error: {
                                            type: "string",
                                            example: "Internal server error."
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            },
            put: {
                tags: ["Services"],
                summary: "Updates an existing category.",
                description: "Updates a category record in the database.",
                operationId: "update_category",
                parameters: [{
                    name: "parent_category",
                    in: "path",
                    required: true,
                    schema: {
                        type: "string",
                        example: "Water"
                    }
                },
                {
                    name: "subcategory_name",
                    in: "path",
                    required: true,
                    schema: {
                        type: "string",
                        example: "Burst Pipe"
                    }
                }],
                requestBody: {
                    required: true,
                    content: {
                        'application/x-www-form-urlencoded': {
                            schema: {
                                type: 'object',
                                properties: {
                                    description: {
                                        type: "string",
                                        example: "A pipe that has burst and is causing water loss"
                                    },
                                    default_priority: {
                                        type: "string",
                                        example: "CRITICAL"
                                    },
                                    department_assigned: {
                                        type: "string",
                                        example: "Emergency Services"
                                    },
                                    estimated_resolution_time: {
                                        type: "string",
                                        format: "time",
                                        example: "02:00:00"
                                    },
                                    requires_field_work: {
                                        type: "boolean",
                                        example: true
                                    }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: "Successfully returns the faults.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        parent_category: {
                                            type: "string",
                                            example: "Water"
                                        },
                                        subcategory_name: {
                                            type: "string",
                                            example: "Burst Pipe"
                                        },
                                        description: {
                                            type: "string",
                                            example: "A pipe that has burst and is causing water loss"
                                        },
                                        default_priority: {
                                            type: "string",
                                            example: "HIGH"
                                        },
                                        department_assigned: {
                                            type: "string",
                                            example: "Roads & Transport"
                                        },
                                        estimated_resolution_time: {
                                            type: "string",
                                            format: "time",
                                            example: "04:00:00"
                                        },
                                        requires_field_work: {
                                            type: "boolean",
                                            example: true
                                        },
                                        active_status: {
                                            type: "boolean",
                                            example: true
                                        }
                                    }
                                }
                            }
                        }
                    },
                    404: {
                        description: "Category not found.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Category not found or inactive"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    500: {
                        description: "Failed to update the category.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Failed to update category"
                                        },
                                        error: {
                                            type: "string",
                                            example: "Internal server error."
                                        }
                                    }
                                }
                            }
                        }
                    }
                },
            },
            delete: {
                tags: ["Services"],
                summary: "Deletes an existing category.",
                description: "Sets active_status to false to conserve faults that reference it.",
                operationId: "delete_fault",
                parameters: [{
                    name: "parent_category",
                    in: "path",
                    required: true,
                    schema: {
                        type: "string",
                        example: "Water"
                    }
                },
                {
                    name: "subcategory_name",
                    in: "path",
                    required: true,
                    schema: {
                        type: "string",
                        example: "Burst Pipe"
                    }
                }],
                responses: {
                    200: {
                        description: "Fault deleted successfully.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "object",
                                            properties: {
                                                parent_category: {
                                                    type: "string",
                                                    example: "Water"
                                                },
                                                subcategory_name: {
                                                    type: "string",
                                                    example: "Burst Pipe"
                                                },
                                                active_status: false
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    },
                    404: {
                        description: "Category not found.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Category not found"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    500: {
                        description: "Failed to delete the category.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Failed to delete category"
                                        },
                                        error: {
                                            type: "string",
                                            example: "Internal server error."
                                        }
                                    }
                                }
                            }
                        }
                    }
                },
            }
        },

        /*
        *   RESIDENT SIDE TRACKING ENDPOINTS
        */
        "/api/services/fault/status/ref/:ref_num": {
            get: {
                tags: ["Services"],
                summary: "Check the status of a specific fault",
                description: "Check the status of a fault identified by the passed in reference number.",
                operationId: "get_fault_status",
                parameters: [{
                    name: "ref_num",
                    in: "path",
                    required: true,
                    schema: {
                        type: "string",
                        example: "REF-20260502-003"
                    }
                }],
                responses: {
                    200: {
                        description: "Successfully returns the fault status",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        refNum: {
                                            type: "string",
                                            example: "REF-20260501-002"
                                        },
                                        status: {
                                            type: "string",
                                            example: "In Progress"
                                        },
                                        createdAt: {
                                            type: "string",
                                            format: "date-time",
                                            example: "2026-04-05T08:15:00:000Z"
                                        },
                                        updatedAt: {
                                            type: "string",
                                            format: "date-time",
                                            example: "2026-05-07T10:16:00:000Z"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    404: {
                        description: "Fault couldn't be found",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Fault not found"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    500: {
                        description: "Failed to retrieve the fault status.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Failed to retrieve fault status"
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/services/fault/details/:fault_id": {
            get: {
                tags: ["Services"],
                summary: "Get the details pertaining to a specific fault.",
                description: "Return all the details of the fault specified by fault_id.",
                operationId: "get_fault_details",
                parameters: [{
                    name: "fault_id",
                    in: "path",
                    required: true,
                    schema: {
                        type: "integer",
                        example: 1
                    }
                }],
                responses: {
                    200: {
                        description: "Successfully returns the fault status",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        faultId: {
                                            type: "integer",
                                            example: 2
                                        },
                                        refNum: {
                                            type: "string",
                                            example: "REF-20260501-002"
                                        },
                                        title: {
                                            type: "string",
                                            example: "Major pipe burst on Main Reef Rd."
                                        },
                                        description: {
                                            type: "string",
                                            example: "Water gushing from burst main flooding the road."
                                        },
                                        status: {
                                            type: "string",
                                            example: "In Progress"
                                        },
                                        priority: {
                                            type: "string",
                                            example: "CRITICAL"
                                        },
                                        category: {
                                            type: "string",
                                            example: "Electrical fault"
                                        },
                                        location: {
                                            type: "string",
                                            example: "Main Reef rd"
                                        },
                                        images: {
                                            type: "array",
                                            items: {
                                                type: "string",
                                                example: [
                                                    "https://www.image1.com",
                                                    "/images/user/image2.png"
                                                ]
                                            }
                                        },
                                        createdAt: {
                                            type: "string",
                                            format: "date-time",
                                            example: "2026-04-05T08:15:00:000Z"
                                        },
                                        updatedAt: {
                                            type: "string",
                                            format: "date-time",
                                            example: "2026-05-07T10:16:00:000Z"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    404: {
                        description: "Fault couldn't be found",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Fault not found"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    500: {
                        description: "Failed to retrieve the fault.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Failed to retrieve fault"
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/services/user/:user_id/faults": {
            get: {
                tags: ["Services"],
                summary: "Search for all the faults created by a user.",
                description: "Returns all faults that are created by user, user_id.",
                operationId: "get_user_faults",
                parameters: [{
                    name: "user_id",
                    in: "path",
                    required: true,
                    schema: {
                        type: "integer",
                        example: 15
                    }
                }],
                responses: {
                    200: {
                        description: "Successfully returns the fault status",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "array",
                                    items: {
                                        type: "object",
                                        properties: {
                                            faultId: {
                                                type: "integer",
                                                example: 3
                                            },
                                            refNum: {
                                                type: "string",
                                                example: "REF-20260502-0002"
                                            },
                                            title: {
                                                type: "string",
                                                example: "Pipe burst on Lunnon rd"
                                            },
                                            status: {
                                                type: "string",
                                                example: "In Progress"
                                            },
                                            createdAt: {
                                                type: "string",
                                                format: "date-time",
                                                example: "2025-02-01T08:15:00.000Z"
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    },
                    400: {
                        description: "User id not provided",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "User ID is required"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    404: {
                        description: "Faults couldn't be found",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "No faults for this user"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    500: {
                        description: "Failed to retrieve the user's faults.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Error occurred while retrieving user faults"
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/services/user/:user_id/fault/count": {
            get: {
                tags: ["Services"],
                summary: "Get user's fault count.",
                description: "Returns the number of faults issued by the spesified user.",
                operationId: "get_user_fault_count",
                parameters: [{
                    name: "user_id",
                    in: "path",
                    required: true,
                    schema: {
                        type: "integer",
                        example: 5
                    }
                }],
                responses: {
                    200: {
                        description: "Faults counted successfully.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        totalFaults: {
                                            type: "integer",
                                            example: 20
                                        }
                                    }
                                }
                            }
                        }
                    },
                    500: {
                        description: "Failed to delete fault.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Failed to count faults"
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/services/faults/lon/:longitude/lat/:latitude": {
            get: {
                tags: ["Services"],
                summary: "Search for faults using latitude and longitude.",
                description: "Returns all faults that match the latitude and longitude values.",
                operationId: "get_location_faults",
                parameters: [{
                    name: "longitude",
                    in: "path",
                    required: true,
                    schema: {
                        type: "number",
                        format: "float",
                        example: 28.047305
                    }
                },
                {
                    name: "latitude",
                    in: "path",
                    required: true,
                    schema: {
                        type: "number",
                        format: "float",
                        example: -26.204103
                    }
                }],
                responses: {
                    200: {
                        description: "Successfully returned the faults",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "array",
                                    items: {
                                        type: "object",
                                        properties: {
                                            faultId: {
                                                type: "integer",
                                                example: 7
                                            },
                                            refNum: {
                                                type: "string",
                                                example: "REF-20260201-0001"
                                            },
                                            title: {
                                                type: "string",
                                                example: "Water leak"
                                            },
                                            status: {
                                                type: "string",
                                                example: "In Progress"
                                            },
                                            createdAt: {
                                                type: "string",
                                                format: "date-time",
                                                example: "2025-02-01T08:15:00.000Z"
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    },
                    400: {
                        description: "Either longitude or latitude was not provided correctly.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Invalid longitude or latitude"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    404: {
                        description: "Faults could not be found",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "No faults for this location"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    500: {
                        description: "Failed to retrieve faults by location.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Error occurred while retrieving faults by location"
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/services/fault/status/:status/lon/:longitude/lat/:latitude": {
            get: {
                tags: ["Services"],
                summary: "Get faults using both status and location.",
                description: "Return all faults that are at a particular location and that have the specified status.",
                operationId: "get_by_status_location",
                parameters: [{
                    name: "status",
                    in: "path",
                    required: true,
                    schema: {
                        type: "string",
                        example: "In Progress"
                    }
                },
                {
                    name: "longitude",
                    in: "path",
                    required: true,
                    schema: {
                        type: "number",
                        format: "float",
                        example: 28.047305
                    }
                },
                {
                    name: "latitude",
                    in: "path",
                    required: true,
                    schema: {
                        type: "number",
                        format: "float",
                        example: -26.204103
                    }
                }],
                responses: {
                    200: {
                        description: "Successfully returned the faults",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "array",
                                    items: {
                                        type: "object",
                                        properties: {
                                            refNum: {
                                                type: "string",
                                                example: "REF-20260201-0001"
                                            },
                                            status: {
                                                type: "string",
                                                example: "In Progress"
                                            },
                                            createdAt: {
                                                type: "string",
                                                format: "date-time",
                                                example: "2025-02-01T08:15:00.000Z"
                                            },
                                            updatedAt: {
                                                type: "string",
                                                format: "date-time",
                                                example: "2025-03-01T10:15:00.000Z"
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    },
                    400: {
                        description: "Status, longitude or latitude was not provided correctly.",
                        content: {
                            "application/json": {
                                schema: {
                                    oneOf: [{
                                        type: "object",
                                        properties: {
                                            response: {
                                                type: "string",
                                                example: "Invalid longitude or latitude"
                                            }
                                        }
                                    },
                                    {
                                        type: "object",
                                        properties: {
                                            response: {
                                                type: "string",
                                                example: "Invalid status"
                                            }
                                        }
                                    }]
                                }
                            }
                        }
                    },
                    404: {
                        description: "Faults could not be found",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "No faults found"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    500: {
                        description: "Failed to retrieve faults by status and coordinates.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Failed to retrieve faults"
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/services/fault/priority/:defaultPriority/lon/:longitude/lat/:latitude": {
            get: {
                tags: ["Services"],
                summary: "Get faults by priority and coordinates.",
                description: "Returns all the faults that share the priority, longitude, and latitude.",
                operationId: "get_by_priority_location",
                parameters: [{
                    name: "priority",
                    in: "path",
                    required: true,
                    schema: {
                        type: "string",
                        example: "HIGH"
                    }
                },
                {
                    name: "longitude",
                    in: "path",
                    required: true,
                    schema: {
                        type: "number",
                        format: "float",
                        example: 28.047305
                    }
                },
                {
                    name: "latitude",
                    in: "path",
                    required: true,
                    schema: {
                        type: "number",
                        format: "float",
                        example: -26.204103
                    }
                }],
                responses: {
                    200: {
                        description: "Successfully returned the faults",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "array",
                                    items: {
                                        type: "object",
                                        properties: {
                                            faultId: {
                                                type: "integer",
                                                example: 2
                                            },
                                            refNum: {
                                                type: "string",
                                                example: "REF-20260201-0001"
                                            },
                                            title: {
                                                type: "string",
                                                example: "Major pipe burst on Duxbury rd"
                                            },
                                            priority: {
                                                type: "string",
                                                example: "HIGH"
                                            },
                                            status: {
                                                type: "string",
                                                example: "In Progress"
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    },
                    400: {
                        description: "Status, longitude or latitude was not provided correctly.",
                        content: {
                            "application/json": {
                                schema: {
                                    oneOf: [{
                                        type: "object",
                                        properties: {
                                            response: {
                                                type: "string",
                                                example: "Invalid longitude or latitude"
                                            }
                                        }
                                    },
                                    {
                                        type: "object",
                                        properties: {
                                            message: {
                                                type: "string",
                                                example: "Invalid priority"
                                            }
                                        }
                                    }]
                                }
                            }
                        }
                    },
                    404: {
                        description: "Faults could not be found",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        message: {
                                            type: "string",
                                            example: "No faults found"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    500: {
                        description: "Failed to retrieve faults by priority and coordinates.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        message: {
                                            type: "string",
                                            example: "Failed to retrieve fault."
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        tags: [{ name: "Services", description: "Operations related to services" }]
    }
};

export default servicesSwagger;
