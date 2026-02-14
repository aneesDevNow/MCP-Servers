import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { query } from "../db.js";

export function registerAdvancedTools(server: McpServer): void {
    // ── create_extension ──────────────────────────────────────────────
    server.tool(
        "create_extension",
        "Install a PostgreSQL extension.",
        {
            name: z.string().describe("Extension name (e.g., uuid-ossp, pgcrypto, postgis)"),
            schema: z.string().optional().describe("Schema to install the extension into"),
            ifNotExists: z.boolean().optional().default(true).describe("Add IF NOT EXISTS"),
        },
        async ({ name, schema, ifNotExists }) => {
            try {
                let sql = "CREATE EXTENSION";
                if (ifNotExists) sql += " IF NOT EXISTS";
                sql += ` "${name}"`;
                if (schema) sql += ` SCHEMA "${schema}"`;
                await query(sql);
                return {
                    content: [{ type: "text" as const, text: `Extension "${name}" installed.\n\nSQL:\n${sql}` }],
                };
            } catch (error: unknown) {
                const msg = error instanceof Error ? error.message : String(error);
                return { content: [{ type: "text" as const, text: `Error: ${msg}` }], isError: true };
            }
        }
    );

    // ── drop_extension ────────────────────────────────────────────────
    server.tool(
        "drop_extension",
        "Remove a PostgreSQL extension.",
        {
            name: z.string().describe("Extension name"),
            cascade: z.boolean().optional().default(false).describe("Use CASCADE"),
            ifExists: z.boolean().optional().default(true).describe("Add IF EXISTS"),
        },
        async ({ name, cascade, ifExists }) => {
            try {
                let sql = "DROP EXTENSION";
                if (ifExists) sql += " IF EXISTS";
                sql += ` "${name}"`;
                if (cascade) sql += " CASCADE";
                await query(sql);
                return {
                    content: [{ type: "text" as const, text: `Extension "${name}" removed.\n\nSQL:\n${sql}` }],
                };
            } catch (error: unknown) {
                const msg = error instanceof Error ? error.message : String(error);
                return { content: [{ type: "text" as const, text: `Error: ${msg}` }], isError: true };
            }
        }
    );

    // ── create_function ───────────────────────────────────────────────
    server.tool(
        "create_function",
        "Create or replace a PL/pgSQL or SQL function.",
        {
            name: z.string().describe("Function name"),
            schema: z.string().optional().default("public").describe("Schema name. Default: public"),
            args: z.string().optional().default("").describe("Function arguments, e.g. 'x INTEGER, y INTEGER'"),
            returns: z.string().describe("Return type, e.g. 'INTEGER', 'TABLE(id INT, name TEXT)', 'VOID'"),
            body: z.string().describe("Function body"),
            language: z.enum(["plpgsql", "sql"]).optional().default("plpgsql").describe("Language. Default: plpgsql"),
            replace: z.boolean().optional().default(true).describe("Use CREATE OR REPLACE"),
        },
        async ({ name, schema, args, returns, body, language, replace }) => {
            try {
                const cr = replace ? "CREATE OR REPLACE" : "CREATE";
                const sql = `${cr} FUNCTION "${schema}"."${name}"(${args})
RETURNS ${returns}
LANGUAGE ${language}
AS $$
${body}
$$`;
                await query(sql);
                return {
                    content: [{ type: "text" as const, text: `Function "${schema}"."${name}" created.\n\nSQL:\n${sql}` }],
                };
            } catch (error: unknown) {
                const msg = error instanceof Error ? error.message : String(error);
                return { content: [{ type: "text" as const, text: `Error: ${msg}` }], isError: true };
            }
        }
    );

    // ── drop_function ─────────────────────────────────────────────────
    server.tool(
        "drop_function",
        "Drop a function.",
        {
            name: z.string().describe("Function name"),
            schema: z.string().optional().default("public").describe("Schema name. Default: public"),
            args: z.string().optional().default("").describe("Function argument types for signature match"),
            cascade: z.boolean().optional().default(false).describe("Use CASCADE"),
            ifExists: z.boolean().optional().default(true).describe("Add IF EXISTS"),
        },
        async ({ name, schema, args, cascade, ifExists }) => {
            try {
                let sql = "DROP FUNCTION";
                if (ifExists) sql += " IF EXISTS";
                sql += ` "${schema}"."${name}"`;
                if (args) sql += `(${args})`;
                if (cascade) sql += " CASCADE";
                await query(sql);
                return {
                    content: [{ type: "text" as const, text: `Function "${schema}"."${name}" dropped.\n\nSQL:\n${sql}` }],
                };
            } catch (error: unknown) {
                const msg = error instanceof Error ? error.message : String(error);
                return { content: [{ type: "text" as const, text: `Error: ${msg}` }], isError: true };
            }
        }
    );

    // ── get_table_stats ───────────────────────────────────────────────
    server.tool(
        "get_table_stats",
        "Get table statistics: row count, sizes, dead tuples, last vacuum/analyze.",
        {
            table: z.string().describe("Table name"),
            schema: z.string().optional().default("public").describe("Schema name. Default: public"),
        },
        async ({ table, schema }) => {
            try {
                const result = await query(
                    `SELECT
             s.relname as table_name,
             s.n_live_tup as live_rows,
             s.n_dead_tup as dead_rows,
             s.n_tup_ins as inserts,
             s.n_tup_upd as updates,
             s.n_tup_del as deletes,
             s.last_vacuum,
             s.last_autovacuum,
             s.last_analyze,
             s.last_autoanalyze,
             pg_size_pretty(pg_table_size(c.oid)) as table_size,
             pg_size_pretty(pg_indexes_size(c.oid)) as indexes_size,
             pg_size_pretty(pg_total_relation_size(c.oid)) as total_size
           FROM pg_stat_user_tables s
           JOIN pg_class c ON s.relid = c.oid
           JOIN pg_namespace n ON c.relnamespace = n.oid
           WHERE n.nspname = $2 AND s.relname = $1`,
                    [table, schema]
                );
                return {
                    content: [{ type: "text" as const, text: JSON.stringify(result.rows[0] || {}, null, 2) }],
                };
            } catch (error: unknown) {
                const msg = error instanceof Error ? error.message : String(error);
                return { content: [{ type: "text" as const, text: `Error: ${msg}` }], isError: true };
            }
        }
    );

    // ── get_database_size ─────────────────────────────────────────────
    server.tool(
        "get_database_size",
        "Get the current database size and connection information.",
        {},
        async () => {
            try {
                const result = await query(
                    `SELECT
             current_database() as database_name,
             pg_size_pretty(pg_database_size(current_database())) as database_size,
             current_user,
             inet_server_addr() as server_address,
             inet_server_port() as server_port,
             version() as pg_version,
             (SELECT count(*) FROM pg_stat_activity WHERE datname = current_database()) as active_connections`
                );
                return {
                    content: [{ type: "text" as const, text: JSON.stringify(result.rows[0], null, 2) }],
                };
            } catch (error: unknown) {
                const msg = error instanceof Error ? error.message : String(error);
                return { content: [{ type: "text" as const, text: `Error: ${msg}` }], isError: true };
            }
        }
    );

    // ── list_active_queries ───────────────────────────────────────────
    server.tool(
        "list_active_queries",
        "List currently active/running queries on the database.",
        {},
        async () => {
            try {
                const result = await query(
                    `SELECT
             pid,
             usename as username,
             datname as database,
             state,
             query,
             query_start,
             now() - query_start as duration,
             wait_event_type,
             wait_event
           FROM pg_stat_activity
           WHERE datname = current_database()
             AND state != 'idle'
             AND pid != pg_backend_pid()
           ORDER BY query_start`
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

    // ── cancel_query ──────────────────────────────────────────────────
    server.tool(
        "cancel_query",
        "Cancel a running query by its process ID (PID).",
        {
            pid: z.number().describe("Process ID of the query to cancel"),
            terminate: z
                .boolean()
                .optional()
                .default(false)
                .describe("If true, use pg_terminate_backend (forceful). Default: pg_cancel_backend (graceful)"),
        },
        async ({ pid, terminate }) => {
            try {
                const fn = terminate ? "pg_terminate_backend" : "pg_cancel_backend";
                const result = await query(`SELECT ${fn}($1)`, [pid]);
                const success = result.rows[0]?.[fn];
                return {
                    content: [
                        {
                            type: "text" as const,
                            text: success
                                ? `Query with PID ${pid} ${terminate ? "terminated" : "cancelled"} successfully.`
                                : `Could not ${terminate ? "terminate" : "cancel"} query with PID ${pid}. It may have already finished.`,
                        },
                    ],
                };
            } catch (error: unknown) {
                const msg = error instanceof Error ? error.message : String(error);
                return { content: [{ type: "text" as const, text: `Error: ${msg}` }], isError: true };
            }
        }
    );

    // ── vacuum_table ──────────────────────────────────────────────────
    server.tool(
        "vacuum_table",
        "Run VACUUM on a table to reclaim storage and update statistics.",
        {
            table: z.string().describe("Table name"),
            schema: z.string().optional().default("public").describe("Schema name. Default: public"),
            full: z.boolean().optional().default(false).describe("Run FULL vacuum (exclusive lock)"),
            analyze: z.boolean().optional().default(true).describe("Also run ANALYZE. Default: true"),
        },
        async ({ table, schema, full, analyze }) => {
            try {
                let sql = "VACUUM";
                if (full) sql += " FULL";
                if (analyze) sql += " ANALYZE";
                sql += ` "${schema}"."${table}"`;
                await query(sql);
                return {
                    content: [{ type: "text" as const, text: `VACUUM completed on "${schema}"."${table}".\n\nSQL:\n${sql}` }],
                };
            } catch (error: unknown) {
                const msg = error instanceof Error ? error.message : String(error);
                return { content: [{ type: "text" as const, text: `Error: ${msg}` }], isError: true };
            }
        }
    );

    // ── create_schema ─────────────────────────────────────────────────
    server.tool(
        "create_schema",
        "Create a new schema in the database.",
        {
            name: z.string().describe("Schema name to create"),
            ifNotExists: z.boolean().optional().default(true).describe("Add IF NOT EXISTS"),
            authorization: z.string().optional().describe("Owner role for the schema"),
        },
        async ({ name, ifNotExists, authorization }) => {
            try {
                let sql = "CREATE SCHEMA";
                if (ifNotExists) sql += " IF NOT EXISTS";
                sql += ` "${name}"`;
                if (authorization) sql += ` AUTHORIZATION "${authorization}"`;
                await query(sql);
                return {
                    content: [{ type: "text" as const, text: `Schema "${name}" created.\n\nSQL:\n${sql}` }],
                };
            } catch (error: unknown) {
                const msg = error instanceof Error ? error.message : String(error);
                return { content: [{ type: "text" as const, text: `Error: ${msg}` }], isError: true };
            }
        }
    );

    // ── drop_schema ───────────────────────────────────────────────────
    server.tool(
        "drop_schema",
        "Drop a schema from the database.",
        {
            name: z.string().describe("Schema name to drop"),
            cascade: z.boolean().optional().default(false).describe("Use CASCADE to drop all contained objects"),
            ifExists: z.boolean().optional().default(true).describe("Add IF EXISTS"),
        },
        async ({ name, cascade, ifExists }) => {
            try {
                let sql = "DROP SCHEMA";
                if (ifExists) sql += " IF EXISTS";
                sql += ` "${name}"`;
                if (cascade) sql += " CASCADE";
                await query(sql);
                return {
                    content: [{ type: "text" as const, text: `Schema "${name}" dropped.\n\nSQL:\n${sql}` }],
                };
            } catch (error: unknown) {
                const msg = error instanceof Error ? error.message : String(error);
                return { content: [{ type: "text" as const, text: `Error: ${msg}` }], isError: true };
            }
        }
    );
}
