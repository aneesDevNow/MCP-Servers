export function getProjectTools() {
    return [
        {
            name: "project_list",
            description: "List all projects in Dokploy. Returns all projects with their applications, databases, compose services, etc.",
            inputSchema: {
                type: "object",
                properties: {},
                required: [],
            },
        },
        {
            name: "project_create",
            description: "Create a new project in Dokploy.",
            inputSchema: {
                type: "object",
                properties: {
                    name: {
                        type: "string",
                        description: "Name of the project",
                    },
                    description: {
                        type: "string",
                        description: "Optional description for the project",
                    },
                },
                required: ["name"],
            },
        },
        {
            name: "project_get",
            description: "Get detailed information about a specific project by its ID.",
            inputSchema: {
                type: "object",
                properties: {
                    projectId: {
                        type: "string",
                        description: "The project ID",
                    },
                },
                required: ["projectId"],
            },
        },
        {
            name: "project_remove",
            description: "Remove/delete a project. This will also remove all associated applications, databases, and compose services.",
            inputSchema: {
                type: "object",
                properties: {
                    projectId: {
                        type: "string",
                        description: "The project ID to remove",
                    },
                },
                required: ["projectId"],
            },
        },
        {
            name: "project_update",
            description: "Update a project's name or description.",
            inputSchema: {
                type: "object",
                properties: {
                    projectId: {
                        type: "string",
                        description: "The project ID to update",
                    },
                    name: {
                        type: "string",
                        description: "New name for the project",
                    },
                    description: {
                        type: "string",
                        description: "New description for the project",
                    },
                },
                required: ["projectId"],
            },
        },
    ];
}
export async function handleProjectTool(client, name, args) {
    switch (name) {
        case "project_list":
            return client.get("project.all");
        case "project_create":
            return client.post("project.create", {
                name: args.name,
                ...(args.description ? { description: args.description } : {}),
            });
        case "project_get":
            return client.get("project.one", {
                projectId: args.projectId,
            });
        case "project_remove":
            return client.post("project.remove", {
                projectId: args.projectId,
            });
        case "project_update":
            return client.post("project.update", {
                projectId: args.projectId,
                ...(args.name ? { name: args.name } : {}),
                ...(args.description !== undefined
                    ? { description: args.description }
                    : {}),
            });
        default:
            throw new Error(`Unknown project tool: ${name}`);
    }
}
//# sourceMappingURL=project.js.map