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
        "/api/faults/fault/ref/:ref": {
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
        }

    },
    tags: [{ name: "Services", description: "Operations related to services" }]
};

export default servicesSwagger;
