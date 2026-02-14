import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { query } from "../db.js";

export function registerQueryTools(server: McpServer): void {
    // ── query (read-only SQL) ──────────────────────────────────────────
    server.tool(
        "query",
        "Execute a read-only SQL query (SELECT). Returns rows as JSON.",
        {
            sql: z.string().describe("SQL SELECT statement to execute"),
            params: z
                .array(z.union([z.string(), z.number(), z.boolean(), z.null()]))
                .optional()
                .describe("Optional parameterized query values ($1, $2, ...)"),
        },
        async ({ sql: sqlText, params }) => {
            try {
                const result = await query(sqlText, params);
                return {
                    content: [
                        {
                            type: "text" as const,
                            text: JSON.stringify(
                                { rowCount: result.rowCount, rows: result.rows },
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

    // ── execute (write SQL) ────────────────────────────────────────────
    server.tool(
        "execute",
        "Execute a write SQL statement (INSERT, UPDATE, DELETE, etc.). Returns affected row count.",
        {
            sql: z.string().describe("SQL statement to execute"),
            params: z
                .array(z.union([z.string(), z.number(), z.boolean(), z.null()]))
                .optional()
                .describe("Optional parameterized query values ($1, $2, ...)"),
        },
        async ({ sql: sqlText, params }) => {
            try {
                const result = await query(sqlText, params);
                return {
                    content: [
                        {
                            type: "text" as const,
                            text: JSON.stringify(
                                {
                                    rowCount: result.rowCount,
                                    command: result.command,
                                    rows: result.rows,
                                },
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

    // ── explain_query ──────────────────────────────────────────────────
    server.tool(
        "explain_query",
        "Run EXPLAIN ANALYZE on a SQL query to show the execution plan.",
        {
            sql: z.string().describe("SQL query to explain"),
            analyze: z
                .boolean()
                .optional()
                .default(true)
                .describe("Whether to include ANALYZE (actually runs the query). Default: true"),
        },
        async ({ sql: sqlText, analyze }) => {
            try {
                const prefix = analyze ? "EXPLAIN (ANALYZE, FORMAT JSON)" : "EXPLAIN (FORMAT JSON)";
                const result = await query(`${prefix} ${sqlText}`);
                return {
                    content: [
                        {
                            type: "text" as const,
                            text: JSON.stringify(result.rows, null, 2),
                        },
                    ],
                };
            } catch (error: unknown) {
                const msg = error instanceof Error ? error.message : String(error);
                return { content: [{ type: "text" as const, text: `Error: ${msg}` }], isError: true };
            }
        }
    );
}
