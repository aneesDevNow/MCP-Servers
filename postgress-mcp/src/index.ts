#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { registerQueryTools } from "./tools/query.js";
import { registerSchemaTools } from "./tools/schema.js";
import { registerTableTools } from "./tools/tables.js";
import { registerIndexTools } from "./tools/indexes.js";
import { registerAdvancedTools } from "./tools/advanced.js";
import { registerResources } from "./resources.js";
import { closePool } from "./db.js";

// Create the MCP server
const server = new McpServer(
    {
        name: "postgres-mcp-server",
        version: "1.0.0",
    },
    {
        capabilities: {
            tools: {},
            resources: {},
        },
    }
);

// Register all tools
registerQueryTools(server);
registerSchemaTools(server);
registerTableTools(server);
registerIndexTools(server);
registerAdvancedTools(server);

// Register all resources
registerResources(server);

// Connect via stdio transport
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("PostgreSQL MCP Server running on stdio");
}

// Graceful shutdown
process.on("SIGINT", async () => {
    await closePool();
    process.exit(0);
});

process.on("SIGTERM", async () => {
    await closePool();
    process.exit(0);
});

main().catch((error) => {
    console.error("Fatal error:", error);
    process.exit(1);
});
