
export const openApiSpec = {
  openapi: "3.0.3",

  info: {
    title: "Task Management API",
    version: "1.0.0",
    description:
      "REST API for task management with Admin and Member role-based access control.",
  },

  servers: [
    {
      url: "http://127.0.0.1:5001/demo-task-management/us-central1/api",
      description: "Local Firebase Functions Emulator",
    },
  ],

  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Enter your Supabase access token.",
      },
    },
  },

  
    paths: {
    "/auth/register": {
        post: {
        tags: ["Authentication"],
        summary: "Register a new user",
        description: "Creates a Supabase Auth account and its application profile.",
        requestBody: {
            required: true,
            content: {
            "application/json": {
                schema: {
                type: "object",
                required: ["name", "email", "password", "role"],
                properties: {
                    name: { type: "string", example: "Rahul Sharma" },
                    email: { type: "string", format: "email", example: "rahul@example.com" },
                    password: { type: "string", format: "password", example: "Password123" },
                    role: { type: "string", enum: ["admin", "member"], example: "member" },
                },
                },
            },
            },
        },
        responses: {
            "201": { description: "User registered successfully" },
            "400": { description: "Invalid registration data" },
        },
        },
    },

    "/auth/login": {
        post: {
        tags: ["Authentication"],
        summary: "Login user",
        requestBody: {
            required: true,
            content: {
            "application/json": {
                schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                    email: { type: "string", format: "email", example: "rahul@example.com" },
                    password: { type: "string", format: "password", example: "Password123" },
                },
                },
            },
            },
        },
        responses: {
            "200": { description: "Login successful; returns user and session tokens" },
            "400": { description: "Invalid login data" },
        },
        },
    },

    "/auth/logout": {
        post: {
        tags: ["Authentication"],
        summary: "Logout user",
        security: [{ bearerAuth: [] }],
        requestBody: {
            required: true,
            content: {
            "application/json": {
                schema: {
                type: "object",
                required: ["refreshToken"],
                properties: {
                    refreshToken: {
                    type: "string",
                    example: "your-refresh-token",
                    },
                },
                },
            },
            },
        },
        responses: {
            "200": { description: "Logged out successfully" },
            "401": { description: "Authentication required or invalid token" },
        },
        },
    },

        "/users/me": {
        get: {
            tags: ["Users"],
            summary: "Get current user profile",
            description: "Returns the profile of the currently authenticated user.",
            security: [{ bearerAuth: [] }],
            responses: {
            "200": {
                description: "User profile retrieved successfully",
            },
            "401": {
                description: "Authentication required or invalid token",
            },
            },
        },
        },

        "/users/members": {
            get: {
                tags: ["Users"],
                summary: "Get all members",
                description: "Returns all registered users with the member role. Admin access only.",
                security: [{ bearerAuth: [] }],
                responses: {
                "200": {
                    description: "Members retrieved successfully",
                },
                "401": {
                    description: "Authentication required",
                },
                "403": {
                    description: "Admin access required",
                },
                },
            },
        },

"/tasks": {
  post: {
    tags: ["Tasks"],
    summary: "Create a task",
    description: "Admin creates a task and assigns it to a member.",
    security: [{ bearerAuth: [] }],
    requestBody: {
      required: true,
      content: {
        "application/json": {
          schema: {
            type: "object",
            required: ["title", "assignedTo"],
            properties: {
              title: { type: "string", example: "Complete API integration" },
              description: { type: "string", example: "Integrate frontend with backend APIs" },
              assignedTo: {
                type: "string",
                format: "uuid",
                description: "ID of the member receiving the task",
              },
            },
          },
        },
      },
    },
    responses: {
      "201": { description: "Task created successfully" },
      "400": { description: "Invalid task data" },
      "401": { description: "Authentication required" },
      "403": { description: "Admin access required" },
    },
  },

  get: {
    tags: ["Tasks"],
    summary: "Get tasks",
    description: "Admin gets all tasks. Member gets only their assigned tasks.",
    security: [{ bearerAuth: [] }],
    responses: {
      "200": { description: "Tasks retrieved successfully" },
      "401": { description: "Authentication required" },
    },
  },
},

"/tasks/{id}": {
  get: {
    tags: ["Tasks"],
    summary: "Get task by ID",
    description: "Admin can access any task. Members can access only their assigned tasks.",
    security: [{ bearerAuth: [] }],
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: { type: "string", format: "uuid" },
      },
    ],
    responses: {
      "200": { description: "Task retrieved successfully" },
      "401": { description: "Authentication required" },
      "403": { description: "Access denied" },
      "404": { description: "Task not found" },
    },
  },

  delete: {
    tags: ["Tasks"],
    summary: "Delete task",
    description: "Admin deletes a task.",
    security: [{ bearerAuth: [] }],
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: { type: "string", format: "uuid" },
      },
    ],
    responses: {
      "200": { description: "Task deleted successfully" },
      "401": { description: "Authentication required" },
      "403": { description: "Admin access required" },
      "404": { description: "Task not found" },
    },
  },
},

"/tasks/{id}/assign": {
  patch: {
    tags: ["Tasks"],
    summary: "Assign or reassign a task",
    description: "Admin assigns an existing task to a member.",
    security: [{ bearerAuth: [] }],
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: { type: "string", format: "uuid" },
      },
    ],
    requestBody: {
      required: true,
      content: {
        "application/json": {
          schema: {
            type: "object",
            required: ["assignedTo"],
            properties: {
              assignedTo: {
                type: "string",
                format: "uuid",
                example: "00000000-0000-4000-8000-000000000001",
              },
            },
          },
        },
      },
    },
    responses: {
      "200": { description: "Task assigned successfully" },
      "400": { description: "Invalid assignment data" },
      "401": { description: "Authentication required" },
      "403": { description: "Admin access required" },
      "404": { description: "Task or member not found" },
    },
  },
},

        "/tasks/{id}/status": {
        patch: {
            tags: ["Tasks"],
            summary: "Update task status",
            description: "Updates status sequentially: backlog → pending → completed.",
            security: [{ bearerAuth: [] }],
            parameters: [
            {
                name: "id",
                in: "path",
                required: true,
                schema: { type: "string", format: "uuid" },
            },
            ],
            requestBody: {
            required: true,
            content: {
                "application/json": {
                schema: {
                    type: "object",
                    required: ["status"],
                    properties: {
                    status: {
                        type: "string",
                        enum: ["backlog", "pending", "completed"],
                        example: "pending",
                    },
                    },
                },
                },
            },
            },
            responses: {
            "200": { description: "Task status updated successfully" },
            "400": { description: "Invalid status or transition" },
            "401": { description: "Authentication required" },
            "403": { description: "Access denied" },
            "404": { description: "Task not found" },
            },
        },
        },

    "/dashboard": {
    get: {
        tags: ["Dashboard"],
        summary: "Get dashboard statistics",
        description:
        "Admin receives statistics for all tasks. Members receive statistics for their assigned tasks.",
        security: [{ bearerAuth: [] }],
        responses: {
        "200": {
            description: "Dashboard statistics retrieved successfully",
            content: {
            "application/json": {
                schema: {
                type: "object",
                properties: {
                    success: { type: "boolean", example: true },
                    data: {
                    type: "object",
                    properties: {
                        totalTasks: { type: "integer", example: 10 },
                        backlog: { type: "integer", example: 3 },
                        pending: { type: "integer", example: 4 },
                        completed: { type: "integer", example: 3 },
                    },
                    },
                },
                },
            },
            },
        },
        "401": { description: "Authentication required" },
        },
    },
    },



    },

};
