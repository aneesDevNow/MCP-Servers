import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { query } from "./db.js";

export function registerResources(server: McpServer): void {
    // ── Static resource: list all schemas ─────────────────────────────
    server.resource(
        "schemas",
        "postgres://schemas",
        { description: "List all schemas in the current database", mimeType: "application/json" },
        async () => {
            const result = await query(
                `SELECT schema_name, schema_owner
         FROM information_schema.schemata
         ORDER BY schema_name`
            );
            return {
                contents: [
                    {
                        uri: "postgres://schemas",
                        mimeType: "application/json",
                        text: JSON.stringify(result.rows, null, 2),
                    },
                ],
            };
        }
    );

    // ── Resource template: tables in a schema ─────────────────────────
    server.resource(
        "schema_tables",
        new ResourceTemplate("postgres://schema/{schema}/tables", { list: undefined }),
        { description: "List tables in a specific schema", mimeType: "application/json" },
        async (uri, { schema }) => {
            const result = await query(
                `SELECT table_name, table_type
         FROM information_schema.tables
         WHERE table_schema = $1
         ORDER BY table_name`,
                [schema as string]
            );
            return {
                contents: [
                    {
                        uri: uri.href,
                        mimeType: "application/json",
                        text: JSON.stringify(result.rows, null, 2),
                    },
                ],
            };
        }
    );

    // ── Resource template: columns of a table ─────────────────────────
    server.resource(
        "table_columns",
        new ResourceTemplate("postgres://table/{schema}/{table}/columns", { list: undefined }),
        { description: "Column details for a specific table", mimeType: "application/json" },
        async (uri, { schema, table }) => {
            const result = await query(
                `SELECT column_name, data_type, character_maximum_length,
                is_nullable, column_default, udt_name
         FROM information_schema.columns
         WHERE table_schema = $1 AND table_name = $2
         ORDER BY ordinal_position`,
                [schema as string, table as string]
            );
            return {
                contents: [
                    {
                        uri: uri.href,
                        mimeType: "application/json",
                        text: JSON.stringify(result.rows, null, 2),
                    },
                ],
            };
        }
    );

    // ── Resource template: indexes on a table ─────────────────────────
    server.resource(
        "table_indexes",
        new ResourceTemplate("postgres://table/{schema}/{table}/indexes", { list: undefined }),
        { description: "Indexes on a specific table", mimeType: "application/json" },
        async (uri, { schema, table }) => {
            const result = await query(
                `SELECT
           i.relname as index_name,
           am.amname as index_type,
           pg_get_indexdef(ix.indexrelid) as index_definition,
           ix.indisunique as is_unique,
           ix.indisprimary as is_primary
         FROM pg_index ix
         JOIN pg_class t ON ix.indrelid = t.oid
         JOIN pg_class i ON ix.indexrelid = i.oid
         JOIN pg_namespace n ON t.relnamespace = n.oid
         JOIN pg_am am ON i.relam = am.oid
         WHERE n.nspname = $1 AND t.relname = $2
         ORDER BY i.relname`,
                [schema as string, table as string]
            );
            return {
                contents: [
                    {
                        uri: uri.href,
                        mimeType: "application/json",
                        text: JSON.stringify(result.rows, null, 2),
                    },
                ],
            };
        }
    );
}
