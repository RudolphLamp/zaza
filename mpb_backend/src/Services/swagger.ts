const servicesSwagger = {
    paths: {
        // "/api/services": {
        //     get: {
        //         tags: ["Services"],
        //         summary: "Retrieve all services",
        //         responses: {
        //             200: {
        //                 description: "List of services",
        //                 content: {
        //                     "application/json": {
        //                         schema: {
        //                             type: "array",
        //                             items: {
        //                                 type: "object",
        //                                 properties: {
        //                                     id: { type: "string", example: "S-001" },
        //                                     name: { type: "string", example: "Delivery Service" }
        //                                 }
        //                             }
        //                         }
        //                     }
        //                 }
        //             }
        //         }
        //     },
        //     post: {
        //         tags: ["Services"],
        //         summary: "Create a new service",
        //         requestBody: {
        //             required: true,
        //             content: {
        //                 "application/json": {
        //                     schema: {
        //                         type: "object",
        //                         properties: {
        //                             name: { type: "string", example: "Express Delivery" }
        //                         },
        //                         required: ["name"]
        //                     }
        //                 }
        //             }
        //         },
        //         responses: {
        //             201: { description: "Service created" }
        //         }
        //     }
        // },
        "/api/faults/generate": {
            get: {
                tags: ["Services"],
                summary: "Get a new reference number.",
                description: "Generate a new unique reference number",
                operationId: "create_ref_num",
                responses: {
                    200: {
                        description: "Successfully generated fault reference number."
                    },
                    500: {
                        description: "Failed to generate fault reference number."
                    }
                }
            }
        },
        "api/faults/fault/add": {
            post: {
                tags: ["Services"],
                summary: "Adds a new fault record.",
                description: "Creates a new fault record and generates a unique reference number.",
                operationId: "add_fault",
                requestBody: {
                    required: true,
                    content: {
                        "application/x-www-form-urlencoded.": {
                            schema: {
                                type: "object",
                                required: [
                                    "user_id",
                                    "category_id",
                                    "title"
                                ],
                                properties: {
                                    user_id: {
                                        type: "integer",
                                        example: 1,
                                    },
                                    category_id: {
                                        type: "integer",
                                        example: 2
                                    },
                                    title: {
                                        type: "string",
                                        example: "Electrical fault"
                                    },
                                    description: {
                                        type: "string",
                                        example: "The pipe on the North West corner of the property burst and needs to be repaired."
                                    },
                                    priority: {
                                        type: "string",
                                        example: "HIGH"
                                    },
                                    gps_id: {
                                        type: "integer",
                                        example: 12
                                    },
                                    address_text: {
                                        type: "string",
                                        example: "12 Maple Street"
                                    }
                                }
                            }
                        }
                    }
                },
                responses: {
                    201: {
                        description: "Success",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        faultId: {
                                            type: "integer",
                                            example: 33
                                        },
                                        refNum: {
                                            type: "string",
                                            example: "FL-2026-001"
                                        },
                                        title: {
                                            type: "string",
                                            example: "Water leak"
                                        },
                                        status: {
                                            type: "string",
                                            example: "LOGGED"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    400: {
                        description: "user_id, category_id and title parameters haven't been provided",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "user_id, category_id and title are required"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    500: {
                        description: "Failed to add the fault.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Error occurred while trying to add fault"
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/faults/fault-id/:fault_id": {
            get: {
                tags: ["Services"],
                summary: "Search for a specific fault using its ID.",
                description: "Returns all faults that match the provided ID.",
                operationId: "get_fault_by_id",
                parameters: [{
                    name: "id",
                    in: "path",
                    required: true,
                    schema: {
                        type: "integer",
                        example: 10
                    }
                }],
                responses: {
                    200: {
                        description: "Successfully returns the fault",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        refNum: {
                                            type: "string",
                                            example: "FL-2026-002"
                                        },
                                        status: {
                                            type: "string",
                                            example: "LOGGED"
                                        },
                                        createdAt: {
                                            type: "string",
                                            format: "date",
                                            example: "2026-05-12"
                                        },
                                        updatedAt: {
                                            type: "string",
                                            format: "date",
                                            example: "2026-05-13"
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
        "/api/faults/ref-num/:ref_num": {
            get: {
                tags: ["Services"],
                summary: "Search for a fault using its reference number.",
                description: "Returns all faults that match the passed in reference number.",
                operationId: "get_fault_by_ref_num",
                parameters: [{
                    name: "ref_num",
                    in: "path",
                    required: true,
                    schema: {
                        type: "string",
                        example: "FL-2026-001"
                    }
                }],
                responses: {
                    200: {
                        description: "Successfully returns the fault",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        refNum: {
                                            type: "string",
                                            example: "FL-2026-002"
                                        },
                                        title: {
                                            type: "string",
                                            example: "Electrical fault"
                                        },
                                        status: {
                                            type: "string",
                                            example: "LOGGED"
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
        "/api/faults/status/ref/:ref_num": {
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
                        example: "FL-2026-003"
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
                                            example: "FL-2026-002"
                                        },
                                        status: {
                                            type: "string",
                                            example: "IN_PROGRESS"
                                        },
                                        createdAt: {
                                            type: "string",
                                            format: "date",
                                            example: "2026-04-05"
                                        },
                                        updatedAt: {
                                            type: "string",
                                            format: "date",
                                            example: "2026-05-07"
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
        "/api/faults/gps/:gps_id": {
            get: {
                tags: ["Services"],
                summary: "Search for faults using gps_id.",
                description: "Returns all faults that match the gps_id.",
                operationId: "get_location_faults",
                parameters: [{
                    name: "gps_id",
                    in: "path",
                    required: true,
                    schema: {
                        type: "integer",
                        example: 4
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
                                            example: 7
                                        },
                                        refNum: {
                                            type: "string",
                                            example: "FL-2026-002"
                                        },
                                        title: {
                                            type: "string",
                                            example: "Water leak"
                                        },
                                        status: {
                                            type: "string",
                                            example: "LOGGED"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    400: {
                        description: "GPS id not provided",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "GPS ID is required"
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
                                            example: "No faults for this area"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    500: {
                        description: "Failed to retrieve the GPS.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Error occurred while retrieving GPS"
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/faults/user/:user_id": {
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
                                    type: "object",
                                    properties: {
                                        faultId: {
                                            type: "integer",
                                            example: 3
                                        },
                                        refNum: {
                                            type: "string",
                                            example: "FL-2026-002"
                                        },
                                        title: {
                                            type: "string",
                                            example: "Water leak"
                                        },
                                        status: {
                                            type: "string",
                                            example: "LOGGED"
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
        "/api/faults/ref-num/:ref_num/title": {
            patch: {
                tags: ["Services"],
                summary: "",
                description: "",
                operationId: "update_fault_title",
                parameter: [{
                    name: "ref_num",
                    in: "path",
                    required: true,
                    schema: {
                        type: "string",
                        example: "FL-2026-003"
                    }
                }],
                requestBody: {
                    required: true,
                    content: {
                        "application/x-www-form-urlencoded.": {
                            schema: {
                                type: "object",
                                required: [
                                    "title"
                                ],
                                properties: {
                                    title: {
                                        type: "string",
                                        example: "Water leak"
                                    }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: "Title updated successfully",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Title updated"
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
                                            example: "Fault not found"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    500: {
                        description: "Failed to update fault title.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Failed to update title"
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/faults/ref-num/:ref_num/description": {
            patch: {
                tags: ["Services"],
                summary: "Update the fault description.",
                description: "Update the description of the fault with the matching reference number.",
                operationId: "update_fault_description",
                parameter: [{
                    name: "ref_num",
                    in: "path",
                    required: true,
                    scheme: {
                        type: "string",
                        example: " FL-2026-003"
                    }
                }],
                requestBody: {
                    require: true,
                    content: {
                        "application/x-www-form-urlencoded.": {
                            schema: {
                                type: "object",
                                required: [
                                    "description"
                                ],
                                properties: {
                                    description: {
                                        type: "string",
                                        example: "Water leaking heavily."
                                    }
                                }
                            }
                        }
                    }
                },
                response: {
                    200: {
                        description: "Description updated successfully",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Description updated"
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
                                            example: "Fault not found"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    500: {
                        description: "Failed to update fault title.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Failed to update description"
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/faults/ref-num/:ref_num/cancel": {
            patch: {
                tags: ["Services"],
                summary: "Cancel fault.",
                description: "Cancel the fault with the specific reference number.",
                operationId: "cancel_fault",
                parameter: [{
                    name: "ref_num",
                    in: "path",
                    required: true,
                    scheme: {
                        type: "string",
                        example: "FL-2026-001"
                    }
                }],
                responses: {
                    200: {
                        description: "Fault cancelled successfully",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Fault cancelled"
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
                                            example: "Fault not found"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    500: {
                        description: "Failed to cancel fault.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Failed to cancel fault"
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/faults/remove/:ref_num": {
            delete: {
                tags: ["Services"],
                summary: "Delete a fault.",
                description: "Delete the fault with the specified reference number.",
                operationId: "remove_fault",
                parameters: [{
                    name: "ref_num",
                    in: "path",
                    required: true,
                    scheme: {
                        type: "string",
                        example: "FL-2026-001"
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
                                            type: "string",
                                            example: "Fault was successfully deleted"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    400: {
                        description: "No reference number entered.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Please enter a reference number "
                                        }
                                    }
                                }
                            }
                        }
                    },
                    403: {
                        description: "Faults is already being deleted.",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        response: {
                                            type: "string",
                                            example: "Cannot delete a fault that is already in progress"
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
                                            example: "Fault not found"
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
                                            example: "Error occurred while trying to delete fault"
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/faults/user/:user_id/count": {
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
                                        },
                                        error: {
                                            type: "string",
                                            example: "Error: Fault count could not be returned"
                                        }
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
};

export default servicesSwagger;
