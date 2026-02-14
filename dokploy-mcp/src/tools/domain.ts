import { DokployClient } from "../api-client.js";

export function getDomainTools() {
    return [
        {
            name: "domain_create",
            description:
                "Create a new domain for an application or compose service. Configures Traefik routing.",
            inputSchema: {
                type: "object" as const,
                properties: {
                    applicationId: {
                        type: "string",
                        description: "The application ID (provide this OR composeId)",
                    },
                    composeId: {
                        type: "string",
                        description: "The compose service ID (provide this OR applicationId)",
                    },
                    host: {
                        type: "string",
                        description: "Domain hostname (e.g., app.example.com)",
                    },
                    port: {
                        type: "number",
                        description: "Container port to route traffic to (default: 80)",
                    },
                    https: {
                        type: "boolean",
                        description: "Enable HTTPS with Let's Encrypt (default: false)",
                    },
                    certificateType: {
                        type: "string",
                        description: "Certificate type: none, letsencrypt, custom",
                    },
                    path: {
                        type: "string",
                        description: "Path prefix for routing (default: /)",
                    },
                    serviceName: {
                        type: "string",
                        description: "Service name for compose (required for compose domains)",
                    },
                },
                required: ["host"],
            },
        },
        {
            name: "domain_get",
            description: "Get details of a specific domain by its ID.",
            inputSchema: {
                type: "object" as const,
                properties: {
                    domainId: {
                        type: "string",
                        description: "The domain ID",
                    },
                },
                required: ["domainId"],
            },
        },
        {
            name: "domain_list_by_app",
            description: "List all domains configured for a specific application.",
            inputSchema: {
                type: "object" as const,
                properties: {
                    applicationId: {
                        type: "string",
                        description: "The application ID",
                    },
                },
                required: ["applicationId"],
            },
        },
        {
            name: "domain_list_by_compose",
            description: "List all domains configured for a specific compose service.",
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
            name: "domain_update",
            description: "Update domain configuration (host, port, HTTPS, path, etc.).",
            inputSchema: {
                type: "object" as const,
                properties: {
                    domainId: {
                        type: "string",
                        description: "The domain ID to update",
                    },
                    host: { type: "string", description: "New domain hostname" },
                    port: { type: "number", description: "New container port" },
                    https: { type: "boolean", description: "Enable/disable HTTPS" },
                    certificateType: { type: "string", description: "Certificate type" },
                    path: { type: "string", description: "Path prefix" },
                },
                required: ["domainId"],
            },
        },
        {
            name: "domain_delete",
            description: "Delete a domain configuration.",
            inputSchema: {
                type: "object" as const,
                properties: {
                    domainId: {
                        type: "string",
                        description: "The domain ID to delete",
                    },
                },
                required: ["domainId"],
            },
        },
        {
            name: "domain_generate",
            description:
                "Generate a free traefik.me domain for an application or compose service.",
            inputSchema: {
                type: "object" as const,
                properties: {
                    applicationId: {
                        type: "string",
                        description: "The application ID (provide this OR composeId)",
                    },
                    composeId: {
                        type: "string",
                        description: "The compose service ID (provide this OR applicationId)",
                    },
                },
                required: [],
            },
        },
    ];
}

export async function handleDomainTool(
    client: DokployClient,
    name: string,
    args: Record<string, unknown>
): Promise<unknown> {
    switch (name) {
        case "domain_create":
            return client.post("domain.create", {
                ...(args.applicationId ? { applicationId: args.applicationId } : {}),
                ...(args.composeId ? { composeId: args.composeId } : {}),
                host: args.host,
                ...(args.port !== undefined ? { port: args.port } : {}),
                ...(args.https !== undefined ? { https: args.https } : {}),
                ...(args.certificateType ? { certificateType: args.certificateType } : {}),
                ...(args.path ? { path: args.path } : {}),
                ...(args.serviceName ? { serviceName: args.serviceName } : {}),
            });

        case "domain_get":
            return client.get("domain.one", {
                domainId: args.domainId as string,
            });

        case "domain_list_by_app":
            return client.get("domain.byApplicationId", {
                applicationId: args.applicationId as string,
            });

        case "domain_list_by_compose":
            return client.get("domain.byComposeId", {
                composeId: args.composeId as string,
            });

        case "domain_update": {
            const { domainId, ...rest } = args;
            return client.post("domain.update", { domainId, ...rest });
        }

        case "domain_delete":
            return client.post("domain.delete", {
                domainId: args.domainId,
            });

        case "domain_generate":
            return client.post("domain.generateDomain", {
                ...(args.applicationId ? { applicationId: args.applicationId } : {}),
                ...(args.composeId ? { composeId: args.composeId } : {}),
            });

        default:
            throw new Error(`Unknown domain tool: ${name}`);
    }
}
