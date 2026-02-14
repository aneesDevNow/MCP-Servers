import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { query } from "../db.js";

export function registerSchemaTools(server: McpServer): void {
    // ── list_databases ────────────────────────────────────────────────
    server.tool(
        "list_databases",
        "List all databases on the PostgreSQL server.",
        {},
        async () => {
            try {
                const result = await query(
                    `SELECT datname, pg_database_size(datname) as size_bytes,
                  pg_size_pretty(pg_database_size(datname)) as size
           FROM pg_database WHERE datistemplate = false ORDER BY datname`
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

    // ── list_schemas ──────────────────────────────────────────────────
    server.tool(
        "list_schemas",
        "List all schemas in the current database.",
        {},
        async () => {
            try {
                const result = await query(
                    `SELECT schema_name, schema_owner
           FROM information_schema.schemata
           ORDER BY schema_name`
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

    // ── list_tables ───────────────────────────────────────────────────
    server.tool(
        "list_tables",
        "List all tables, optionally filtered by schema.",
        {
            schema: z
                .string()
                .optional()
                .default("public")
                .describe("Schema name to filter by. Default: public"),
        },
        async ({ schema }) => {
            try {
                const result = await query(
                    `SELECT table_schema, table_name, table_type,
                  pg_size_pretty(pg_total_relation_size(quote_ident(table_schema) || '.' || quote_ident(table_name))) as total_size,
                  (SELECT reltuples::bigint FROM pg_class WHERE oid = (quote_ident(table_schema) || '.' || quote_ident(table_name))::regclass) as estimated_rows
           FROM information_schema.tables
           WHERE table_schema = $1
           ORDER BY table_name`,
                    [schema]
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

    // ── describe_table ────────────────────────────────────────────────
    server.tool(
        "describe_table",
        "Describe a table's columns, data types, defaults, and constraints.",
        {
            table: z.string().describe("Table name"),
            schema: z
                .string()
                .optional()
                .default("public")
                .describe("Schema name. Default: public"),
        },
        async ({ table, schema }) => {
            try {
                const columnsResult = await query(
                    `SELECT
             c.column_name,
             c.data_type,
             c.character_maximum_length,
             c.numeric_precision,
             c.is_nullable,
             c.column_default,
             c.udt_name,
             col_description((quote_ident($2) || '.' || quote_ident($1))::regclass, c.ordinal_position) as column_comment
           FROM information_schema.columns c
           WHERE c.table_schema = $2 AND c.table_name = $1
           ORDER BY c.ordinal_position`,
                    [table, schema]
                );

                const constraintsResult = await query(
                    `SELECT
             tc.constraint_name,
             tc.constraint_type,
             kcu.column_name,
             ccu.table_schema AS foreign_table_schema,
             ccu.table_name AS foreign_table_name,
             ccu.column_name AS foreign_column_name
           FROM information_schema.table_constraints tc
           JOIN information_schema.key_column_usage kcu
             ON tc.constraint_name = kcu.constraint_name AND tc.table_schema = kcu.table_schema
           LEFT JOIN information_schema.constraint_column_usage ccu
             ON tc.constraint_name = ccu.constraint_name AND tc.table_schema = ccu.table_schema
           WHERE tc.table_schema = $2 AND tc.table_name = $1
           ORDER BY tc.constraint_type, tc.constraint_name`,
                    [table, schema]
                );

                return {
                    content: [
                        {
                            type: "text" as const,
                            text: JSON.stringify(
                                { columns: columnsResult.rows, constraints: constraintsResult.rows },
                                null,
                                2
                            ),
                        },
                    ],
                };
            } catch (error: unknown) {
                const msg = error instanceof Error ? error.message : String(error);
                return { content: [{ type: "text" as const, text: `Error: ${msg}` }], isError: true };
            }
        }
    );

    // ── list_views ────────────────────────────────────────────────────
    server.tool(
        "list_views",
        "List all views in a schema.",
        {
            schema: z
                .string()
                .optional()
                .default("public")
                .describe("Schema name. Default: public"),
        },
        async ({ schema }) => {
            try {
                const result = await query(
                    `SELECT table_name as view_name, view_definition
           FROM information_schema.views
           WHERE table_schema = $1
           ORDER BY table_name`,
                    [schema]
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

    // ── list_functions ────────────────────────────────────────────────
    server.tool(
        "list_functions",
        "List all user-defined functions in a schema.",
        {
            schema: z
                .string()
                .optional()
                .default("public")
                .describe("Schema name. Default: public"),
        },
        async ({ schema }) => {
            try {
                const result = await query(
                    `SELECT
             p.proname as function_name,
             pg_get_function_arguments(p.oid) as arguments,
             pg_get_function_result(p.oid) as return_type,
             p.prosrc as source,
             l.lanname as language,
             d.description
           FROM pg_proc p
           JOIN pg_namespace n ON p.pronamespace = n.oid
           JOIN pg_language l ON p.prolang = l.oid
           LEFT JOIN pg_description d ON p.oid = d.objoid
           WHERE n.nspname = $1
             AND p.prokind = 'f'
           ORDER BY p.proname`,
                    [schema]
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

    // ── list_triggers ─────────────────────────────────────────────────
    server.tool(
        "list_triggers",
        "List triggers on a table.",
        {
            table: z.string().describe("Table name"),
            schema: z
                .string()
                .optional()
                .default("public")
                .describe("Schema name. Default: public"),
        },
        async ({ table, schema }) => {
            try {
                const result = await query(
                    `SELECT
             trigger_name,
             event_manipulation,
             event_object_table,
             action_statement,
             action_orientation,
             action_timing
           FROM information_schema.triggers
           WHERE event_object_schema = $2 AND event_object_table = $1
           ORDER BY trigger_name`,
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

    // ── list_constraints ──────────────────────────────────────────────
    server.tool(
        "list_constraints",
        "List all constraints (PK, FK, UNIQUE, CHECK) on a table.",
        {
            table: z.string().describe("Table name"),
            schema: z
                .string()
                .optional()
                .default("public")
                .describe("Schema name. Default: public"),
        },
        async ({ table, schema }) => {
            try {
                const result = await query(
                    `SELECT
             tc.constraint_name,
             tc.constraint_type,
             kcu.column_name,
             ccu.table_name AS foreign_table,
             ccu.column_name AS foreign_column,
             cc.check_clause
           FROM information_schema.table_constraints tc
           LEFT JOIN information_schema.key_column_usage kcu
             ON tc.constraint_name = kcu.constraint_name AND tc.table_schema = kcu.table_schema
           LEFT JOIN information_schema.constraint_column_usage ccu
             ON tc.constraint_name = ccu.constraint_name AND tc.table_schema = ccu.table_schema
             AND tc.constraint_type = 'FOREIGN KEY'
           LEFT JOIN information_schema.check_constraints cc
             ON tc.constraint_name = cc.constraint_name AND tc.constraint_schema = cc.constraint_schema
           WHERE tc.table_schema = $2 AND tc.table_name = $1
           ORDER BY tc.constraint_type, tc.constraint_name`,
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

    // ── list_extensions ───────────────────────────────────────────────
    server.tool(
        "list_extensions",
        "List all installed PostgreSQL extensions.",
        {},
        async () => {
            try {
                const result = await query(
                    `SELECT extname, extversion, n.nspname as schema
           FROM pg_extension e
           JOIN pg_namespace n ON e.extnamespace = n.oid
           ORDER BY extname`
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
}
