import { DokployClient } from "../api-client.js";

export function getComposeTools() {
    return [
        {
            name: "compose_create",
            description: "Create a new Docker Compose service in a project environment. Use project_get or project_list to find the environmentId.",
            inputSchema: {
                type: "object" as const,
                properties: {
                    name: {
                        type: "string",
                        description: "Name of the compose service",
                    },
                    environmentId: {
                        type: "string",
                        description: "The environment ID to create the compose in (get from project_get or project_list)",
                    },
                    composeType: {
                        type: "string",
                        description: "Type: 'docker-compose' or 'stack' (default: docker-compose)",
                    },
                },
                required: ["name", "environmentId"],
            },
        },
        {
            name: "compose_get",
            description: "Get detailed information about a compose service.",
            inputSchema: {
                type: "object" as const,
                properties: {
                    composeId: {
                        type: "string",
                        description: "The compose service ID",
                    },
                },
                required: ["composeId"],
            },
        },
        {
            name: "compose_update",
            description:
                "Update a compose service (name, description, compose file content, env, source type, etc.).",
            inputSchema: {
                type: "object" as const,
                properties: {
                    composeId: {
                        type: "string",
                        description: "The compose service ID",
                    },
                    name: { type: "string", description: "New name" },
                    description: { type: "string", description: "New description" },
                    composeFile: {
                        type: "string",
                        description: "Docker Compose file content (YAML)",
                    },
                    env: {
                        type: "string",
                        description: "Environment variables as KEY=VALUE pairs",
                    },
                    sourceType: {
                        type: "string",
                        description: "Source type: raw, github, gitlab, bitbucket, git",
                    },
                },
                required: ["composeId"],
            },
        },
        {
            name: "compose_delete",
            description: "Delete a compose service permanently.",
            inputSchema: {
                type: "object" as const,
                properties: {
                    composeId: {
                        type: "string",
                        description: "The compose service ID to delete",
                    },
                },
                required: ["composeId"],
            },
        },
        {
            name: "compose_deploy",
            description: "Deploy a compose service.",
            inputSchema: {
                type: "object" as const,
                properties: {
                    composeId: {
                        type: "string",
                        description: "The compose service ID to deploy",
                    },
                },
                required: ["composeId"],
            },
        },
        {
            name: "compose_redeploy",
            description: "Redeploy a compose service (rebuild and restart).",
            inputSchema: {
                type: "object" as const,
                properties: {
                    composeId: {
                        type: "string",
                        description: "The compose service ID to redeploy",
                    },
                },
                required: ["composeId"],
            },
        },
        {
            name: "compose_start",
            description: "Start a stopped compose service.",
            inputSchema: {
                type: "object" as const,
                properties: {
                    composeId: {
                        type: "string",
                        description: "The compose service ID to start",
                    },
                },
                required: ["composeId"],
            },
        },
        {
            name: "compose_stop",
            description: "Stop a running compose service.",
            inputSchema: {
                type: "object" as const,
                properties: {
                    composeId: {
                        type: "string",
                        description: "The compose service ID to stop",
                    },
                },
                required: ["composeId"],
            },
        },
        {
            name: "compose_load_services",
            description: "Load and list all services defined in a compose file.",
            inputSchema: {
                type: "object" as const,
                properties: {
                    composeId: {
                        type: "string",
                        description: "The compose service ID",
                    },
                },
                required: ["composeId"],
            },
        },
    ];
}

export async function handleComposeTool(
    client: DokployClient,
    name: string,
    args: Record<string, unknown>
): Promise<unknown> {
    switch (name) {
        case "compose_create":
            return client.post("compose.create", {
                name: args.name,
                environmentId: args.environmentId,
                ...(args.composeType ? { composeType: args.composeType } : {}),
            });

        case "compose_get":
            return client.get("compose.one", {
                composeId: args.composeId as string,
            });

        case "compose_update": {
            const { composeId, ...rest } = args;
            return client.post("compose.update", { composeId, ...rest });
        }

        case "compose_delete":
            return client.post("compose.delete", {
                composeId: args.composeId,
            });

        case "compose_deploy":
            return client.post("compose.deploy", {
                composeId: args.composeId,
            });

        case "compose_redeploy":
            return client.post("compose.redeploy", {
                composeId: args.composeId,
            });

        case "compose_start":
            return client.post("compose.start", {
                composeId: args.composeId,
            });

        case "compose_stop":
            return client.post("compose.stop", {
                composeId: args.composeId,
            });

        case "compose_load_services":
            return client.get("compose.loadServices", {
                composeId: args.composeId as string,
            });

        default:
            throw new Error(`Unknown compose tool: ${name}`);
    }
}
