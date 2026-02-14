export function getDeploymentTools() {
    return [
        {
            name: "deployment_list",
            description: "List all deployments for a specific application, showing deployment history, status, and logs.",
            inputSchema: {
                type: "object",
                properties: {
                    applicationId: {
                        type: "string",
                        description: "The application ID to list deployments for",
                    },
                },
                required: ["applicationId"],
            },
        },
        {
            name: "deployment_list_by_compose",
            description: "List all deployments for a specific compose service.",
            inputSchema: {
                type: "object",
                properties: {
                    composeId: {
                        type: "string",
                        description: "The compose service ID to list deployments for",
                    },
                },
                required: ["composeId"],
            },
        },
        {
            name: "deployment_list_by_server",
            description: "List all deployments on a specific server.",
            inputSchema: {
                type: "object",
                properties: {
                    serverId: {
                        type: "string",
                        description: "The server ID to list deployments for",
                    },
                },
                required: ["serverId"],
            },
        },
    ];
}
export async function handleDeploymentTool(client, name, args) {
    switch (name) {
        case "deployment_list":
            return client.get("deployment.all", {
                applicationId: args.applicationId,
            });
        case "deployment_list_by_compose":
            return client.get("deployment.allByCompose", {
                composeId: args.composeId,
            });
        case "deployment_list_by_server":
            return client.get("deployment.allByServer", {
                serverId: args.serverId,
            });
        default:
            throw new Error(`Unknown deployment tool: ${name}`);
    }
}
//# sourceMappingURL=deployment.js.map