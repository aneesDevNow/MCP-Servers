import { DokployClient } from "../api-client.js";

export function getDeploymentTools() {
    return [
        {
            name: "deployment_list",
            description:
                "List all deployments for a specific application, showing deployment history, status, and logs.",
            inputSchema: {
                type: "object" as const,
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
                type: "object" as const,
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
                type: "object" as const,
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

export async function handleDeploymentTool(
    client: DokployClient,
    name: string,
    args: Record<string, unknown>
): Promise<unknown> {
    switch (name) {
        case "deployment_list":
            return client.get("deployment.all", {
                applicationId: args.applicationId as string,
            });

        case "deployment_list_by_compose":
            return client.get("deployment.allByCompose", {
                composeId: args.composeId as string,
            });

        case "deployment_list_by_server":
            return client.get("deployment.allByServer", {
                serverId: args.serverId as string,
            });

        default:
            throw new Error(`Unknown deployment tool: ${name}`);
    }
}
