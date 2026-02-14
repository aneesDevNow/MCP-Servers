#!/usr/bin/env node

/**
 * Dokploy MCP Server
 *
 * An MCP server that exposes the Dokploy deployment platform API as tools.
 * Supports managing projects, applications, compose services, databases,
 * deployments, and domains.
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
    CallToolRequestSchema,
    ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { DokployClient, getConfig } from "./api-client.js";
import {
    getProjectTools,
    handleProjectTool,
} from "./tools/project.js";
import {
    getApplicationTools,
    handleApplicationTool,
} from "./tools/application.js";
import {
    getComposeTools,
    handleComposeTool,
} from "./tools/compose.js";
import {
    getDatabaseTools,
    handleDatabaseTool,
} from "./tools/database.js";
import {
    getDeploymentTools,
    handleDeploymentTool,
} from "./tools/deployment.js";
import {
    getDomainTools,
    handleDomainTool,
} from "./tools/domain.js";
import {
    getDockerTools,
    handleDockerTool,
} from "./tools/docker.js";

// Build the complete tool registry
const ALL_TOOLS = [
    ...getProjectTools(),
    ...getApplicationTools(),
    ...getComposeTools(),
    ...getDatabaseTools(),
    ...getDeploymentTools(),
    ...getDomainTools(),
    ...getDockerTools(),
];

// Build a handler dispatch map
type ToolHandler = (
    client: DokployClient,
    name: string,
    args: Record<string, unknown>
) => Promise<unknown>;

const toolHandlers: Record<string, ToolHandler> = {};

for (const tool of getProjectTools()) {
    toolHandlers[tool.name] = handleProjectTool;
}
for (const tool of getApplicationTools()) {
    toolHandlers[tool.name] = handleApplicationTool;
}
for (const tool of getComposeTools()) {
    toolHandlers[tool.name] = handleComposeTool;
}
for (const tool of getDatabaseTools()) {
    toolHandlers[tool.name] = handleDatabaseTool;
}
for (const tool of getDeploymentTools()) {
    toolHandlers[tool.name] = handleDeploymentTool;
}
for (const tool of getDomainTools()) {
    toolHandlers[tool.name] = handleDomainTool;
}
for (const tool of getDockerTools()) {
    toolHandlers[tool.name] = handleDockerTool;
}

async function main() {
    const config = getConfig();
    const client = new DokployClient(config);

    const server = new Server(
        {
            name: "dokploy",
            version: "1.0.0",
        },
        {
            capabilities: {
                tools: {},
            },
        }
    );

    // Handle tools/list
    server.setRequestHandler(ListToolsRequestSchema, async () => {
        return {
            tools: ALL_TOOLS.map((tool) => ({
                name: tool.name,
                description: tool.description,
                inputSchema: {
                    type: "object" as const,
                    properties: tool.inputSchema.properties,
                    required: tool.inputSchema.required,
                },
            })),
        };
    });

    // Handle tools/call
    server.setRequestHandler(CallToolRequestSchema, async (request) => {
        const { name, arguments: args } = request.params;
        const handler = toolHandlers[name];

        if (!handler) {
            return {
                content: [
                    {
                        type: "text" as const,
                        text: `Unknown tool: ${name}`,
                    },
                ],
                isError: true,
            };
        }

        try {
            const result = await handler(client, name, args ?? {});
            return {
                content: [
                    {
                        type: "text" as const,
                        text: JSON.stringify(result, null, 2),
                    },
                ],
            };
        } catch (error) {
            const message =
                error instanceof Error ? error.message : String(error);
            return {
                content: [
                    {
                        type: "text" as const,
                        text: `Error: ${message}`,
                    },
                ],
                isError: true,
            };
        }
    });

    // Start the server with stdio transport
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error(
        `Dokploy MCP server running (${ALL_TOOLS.length} tools registered)`
    );
}

main().catch((error) => {
    console.error("Fatal error:", error);
    process.exit(1);
});
