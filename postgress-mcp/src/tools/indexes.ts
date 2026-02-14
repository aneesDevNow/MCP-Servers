import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { query } from "../db.js";

export function registerIndexTools(server: McpServer): void {
    // ── list_indexes ──────────────────────────────────────────────────
    server.tool(
        "list_indexes",
        "List all indexes on a table.",
        {
            table: z.string().describe("Table name"),
            schema: z.string().optional().default("public").describe("Schema name. Default: public"),
        },
        async ({ table, schema }) => {
            try {
                const result = await query(
                    `SELECT
             i.relname as index_name,
             am.amname as index_type,
             pg_get_indexdef(ix.indexrelid) as index_definition,
             ix.indisunique as is_unique,
             ix.indisprimary as is_primary,
             pg_size_pretty(pg_relation_size(i.oid)) as index_size
           FROM pg_index ix
           JOIN pg_class t ON ix.indrelid = t.oid
           JOIN pg_class i ON ix.indexrelid = i.oid
           JOIN pg_namespace n ON t.relnamespace = n.oid
           JOIN pg_am am ON i.relam = am.oid
           WHERE n.nspname = $2 AND t.relname = $1
           ORDER BY i.relname`,
                    [table, schema]
                );
                return {
                    content: [{ type: "text" as const, text: JSON.stringify(result.rows, null, 2) }],
                };
            } catch (error: unknown) {
                const msg = error instanceof Error ? error.message : String(error);
                return { content: [{ type: "text" as const, text: `Error: ${msg}` }], isError: true };
            }
        }
    );

    // ── create_index ──────────────────────────────────────────────────
    server.tool(
        "create_index",
        "Create an index on a table. Supports UNIQUE, partial, expression, and different index types.",
        {
            table: z.string().describe("Table name"),
            schema: z.string().optional().default("public").describe("Schema name. Default: public"),
            indexName: z.string().describe("Name for the index"),
            columns: z.array(z.string()).describe("Column names or expressions to index"),
            unique: z.boolean().optional().default(false).describe("Create UNIQUE index"),
            method: z
                .enum(["btree", "hash", "gist", "gin", "brin"])
                .optional()
                .default("btree")
                .describe("Index method. Default: btree"),
            where: z.string().optional().describe("WHERE clause for partial index"),
            concurrently: z.boolean().optional().default(false).describe("Create index CONCURRENTLY"),
            ifNotExists: z.boolean().optional().default(false).describe("Add IF NOT EXISTS"),
        },
        async ({ table, schema, indexName, columns, unique, method, where, concurrently, ifNotExists }) => {
            try {
                let sql = "CREATE";
                if (unique) sql += " UNIQUE";
                sql += " INDEX";
                if (concurrently) sql += " CONCURRENTLY";
                if (ifNotExists) sql += " IF NOT EXISTS";
                sql += ` "${indexName}" ON "${schema}"."${table}"`;
                if (method && method !== "btree") sql += ` USING ${method}`;
                sql += ` (${columns.join(", ")})`;
                if (where) sql += ` WHERE ${where}`;

                await query(sql);
                return {
                    content: [{ type: "text" as const, text: `Index "${indexName}" created successfully.\n\nSQL:\n${sql}` }],
                };
            } catch (error: unknown) {
                const msg = error instanceof Error ? error.message : String(error);
                return { content: [{ type: "text" as const, text: `Error: ${msg}` }], isError: true };
            }
        }
    );

    // ── drop_index ────────────────────────────────────────────────────
    server.tool(
        "drop_index",
        "Drop an index.",
        {
            indexName: z.string().describe("Index name to drop"),
            schema: z.string().optional().default("public").describe("Schema name. Default: public"),
            cascade: z.boolean().optional().default(false).describe("Use CASCADE"),
            ifExists: z.boolean().optional().default(false).describe("Add IF EXISTS"),
            concurrently: z.boolean().optional().default(false).describe("Drop index CONCURRENTLY"),
        },
        async ({ indexName, schema, cascade, ifExists, concurrently }) => {
            try {
                let sql = "DROP INDEX";
                if (concurrently) sql += " CONCURRENTLY";
                if (ifExists) sql += " IF EXISTS";
                sql += ` "${schema}"."${indexName}"`;
                if (cascade) sql += " CASCADE";

                await query(sql);
                return {
                    content: [{ type: "text" as const, text: `Index "${indexName}" dropped successfully.\n\nSQL:\n${sql}` }],
                };
            } catch (error: unknown) {
                const msg = error instanceof Error ? error.message : String(error);
                return { content: [{ type: "text" as const, text: `Error: ${msg}` }], isError: true };
            }
        }
    );
}
