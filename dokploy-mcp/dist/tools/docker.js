export function getDockerTools() {
    return [
        {
            name: "docker_containers",
            description: "List all Docker containers on the Dokploy server, optionally filtered by server.",
            inputSchema: {
                type: "object",
                properties: {
                    serverId: {
                        type: "string",
                        description: "Optional server ID to list containers from",
                    },
                },
                required: [],
            },
        },
        {
            name: "docker_containers_by_app",
            description: "List containers matching a specific application name. Returns container IDs, names, and state (running/stopped).",
            inputSchema: {
                type: "object",
                properties: {
                    appName: {
                        type: "string",
                        description: "The Dokploy app name to match (the appName field from app/compose responses)",
                    },
                    appType: {
                        type: "string",
                        description: "Optional filter: 'stack' or 'docker-compose'",
                    },
                    serverId: {
                        type: "string",
                        description: "Optional server ID",
                    },
                },
                required: ["appName"],
            },
        },
        {
            name: "docker_container_config",
            description: "Get Docker inspect config/details for a specific container.",
            inputSchema: {
                type: "object",
                properties: {
                    containerId: {
                        type: "string",
                        description: "The container ID or name",
                    },
                    serverId: {
                        type: "string",
                        description: "Optional server ID",
                    },
                },
                required: ["containerId"],
            },
        },
        {
            name: "docker_container_restart",
            description: "Restart a specific Docker container.",
            inputSchema: {
                type: "object",
                properties: {
                    containerId: {
                        type: "string",
                        description: "The container ID or name to restart",
                    },
                },
                required: ["containerId"],
            },
        },
    ];
}
export async function handleDockerTool(client, name, args) {
    switch (name) {
        case "docker_containers":
            return client.get("docker.getContainers", {
                ...(args.serverId ? { serverId: args.serverId } : {}),
            });
        case "docker_containers_by_app":
            return client.get("docker.getContainersByAppNameMatch", {
                appName: args.appName,
                ...(args.appType ? { appType: args.appType } : {}),
                ...(args.serverId ? { serverId: args.serverId } : {}),
            });
        case "docker_container_config":
            return client.get("docker.getConfig", {
                containerId: args.containerId,
                ...(args.serverId ? { serverId: args.serverId } : {}),
            });
        case "docker_container_restart":
            return client.post("docker.restartContainer", {
                containerId: args.containerId,
            });
        default:
            throw new Error(`Unknown docker tool: ${name}`);
    }
}
//# sourceMappingURL=docker.js.map