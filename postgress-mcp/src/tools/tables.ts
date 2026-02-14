import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { query } from "../db.js";

export function registerTableTools(server: McpServer): void {
    // ── create_table ──────────────────────────────────────────────────
    server.tool(
        "create_table",
        "Create a new table with the given columns definition.",
        {
            table: z.string().describe("Table name to create"),
            schema: z.string().optional().default("public").describe("Schema name. Default: public"),
            columns: z
                .array(
                    z.object({
                        name: z.string().describe("Column name"),
                        type: z.string().describe("PostgreSQL data type (e.g., TEXT, INTEGER, TIMESTAMPTZ)"),
                        nullable: z.boolean().optional().default(true).describe("Allow NULL values. Default: true"),
                        default: z.string().optional().describe("Default value expression"),
                        primaryKey: z.boolean().optional().default(false).describe("Is primary key"),
                        unique: z.boolean().optional().default(false).describe("Add UNIQUE constraint"),
                        references: z
                            .string()
                            .optional()
                            .describe("Foreign key reference, e.g. 'other_table(id)'"),
                    })
                )
                .describe("Array of column definitions"),
            ifNotExists: z.boolean().optional().default(false).describe("Add IF NOT EXISTS clause"),
        },
        async ({ table, schema, columns, ifNotExists }) => {
            try {
                const colDefs = columns.map((col) => {
                    let def = `"${col.name}" ${col.type}`;
                    if (col.primaryKey) def += " PRIMARY KEY";
                    if (!col.nullable && !col.primaryKey) def += " NOT NULL";
                    if (col.unique) def += " UNIQUE";
                    if (col.default) def += ` DEFAULT ${col.default}`;
                    if (col.references) def += ` REFERENCES ${col.references}`;
                    return def;
                });
                const ifne = ifNotExists ? " IF NOT EXISTS" : "";
                const sql = `CREATE TABLE${ifne} "${schema}"."${table}" (\n  ${colDefs.join(",\n  ")}\n)`;
                await query(sql);
                return {
                    content: [{ type: "text" as const, text: `Table "${schema}"."${table}" created successfully.\n\nSQL:\n${sql}` }],
                };
            } catch (error: unknown) {
                const msg = error instanceof Error ? error.message : String(error);
                return { content: [{ type: "text" as const, text: `Error: ${msg}` }], isError: true };
            }
        }
    );

    // ── alter_table ───────────────────────────────────────────────────
    server.tool(
        "alter_table",
        "Alter a table: add, drop, or rename columns, or change column types.",
        {
            table: z.string().describe("Table name"),
            schema: z.string().optional().default("public").describe("Schema name. Default: public"),
            operations: z
                .array(
                    z.object({
                        action: z
                            .enum(["ADD_COLUMN", "DROP_COLUMN", "RENAME_COLUMN", "ALTER_TYPE", "SET_NOT_NULL", "DROP_NOT_NULL", "SET_DEFAULT", "DROP_DEFAULT"])
                            .describe("The ALTER TABLE action to perform"),
                        column: z.string().describe("Column name"),
                        newName: z.string().optional().describe("New column name (for RENAME_COLUMN)"),
                        type: z.string().optional().describe("Data type (for ADD_COLUMN or ALTER_TYPE)"),
                        default: z.string().optional().describe("Default value expression (for SET_DEFAULT)"),
                        nullable: z.boolean().optional().describe("Allow NULL (for ADD_COLUMN)"),
                    })
                )
                .describe("Array of alter operations"),
        },
        async ({ table, schema, operations }) => {
            try {
                const alterClauses = operations.map((op) => {
                    switch (op.action) {
                        case "ADD_COLUMN": {
                            let clause = `ADD COLUMN "${op.column}" ${op.type || "TEXT"}`;
                            if (op.nullable === false) clause += " NOT NULL";
                            if (op.default) clause += ` DEFAULT ${op.default}`;
                            return clause;
                        }
                        case "DROP_COLUMN":
                            return `DROP COLUMN "${op.column}"`;
                        case "RENAME_COLUMN":
                            return `RENAME COLUMN "${op.column}" TO "${op.newName}"`;
                        case "ALTER_TYPE":
                            return `ALTER COLUMN "${op.column}" TYPE ${op.type}`;
                        case "SET_NOT_NULL":
                            return `ALTER COLUMN "${op.column}" SET NOT NULL`;
                        case "DROP_NOT_NULL":
                            return `ALTER COLUMN "${op.column}" DROP NOT NULL`;
                        case "SET_DEFAULT":
                            return `ALTER COLUMN "${op.column}" SET DEFAULT ${op.default}`;
                        case "DROP_DEFAULT":
                            return `ALTER COLUMN "${op.column}" DROP DEFAULT`;
                        default:
                            return "";
                    }
                });
                const sqls = alterClauses.map(
                    (clause) => `ALTER TABLE "${schema}"."${table}" ${clause}`
                );
                for (const sql of sqls) {
                    await query(sql);
                }
                return {
                    content: [
                        {
                            type: "text" as const,
                            text: `Table "${schema}"."${table}" altered successfully.\n\nSQL:\n${sqls.join(";\n")}`,
                        },
                    ],
                };
            } catch (error: unknown) {
                const msg = error instanceof Error ? error.message : String(error);
                return { content: [{ type: "text" as const, text: `Error: ${msg}` }], isError: true };
            }
        }
    );

    // ── drop_table ────────────────────────────────────────────────────
    server.tool(
        "drop_table",
        "Drop a table from the database.",
        {
            table: z.string().describe("Table name to drop"),
            schema: z.string().optional().default("public").describe("Schema name. Default: public"),
            cascade: z.boolean().optional().default(false).describe("Use CASCADE to drop dependent objects"),
            ifExists: z.boolean().optional().default(false).describe("Add IF EXISTS clause"),
        },
        async ({ table, schema, cascade, ifExists }) => {
            try {
                const ife = ifExists ? " IF EXISTS" : "";
                const cas = cascade ? " CASCADE" : "";
                const sql = `DROP TABLE${ife} "${schema}"."${table}"${cas}`;
                await query(sql);
                return {
                    content: [{ type: "text" as const, text: `Table "${schema}"."${table}" dropped successfully.\n\nSQL:\n${sql}` }],
                };
            } catch (error: unknown) {
                const msg = error instanceof Error ? error.message : String(error);
                return { content: [{ type: "text" as const, text: `Error: ${msg}` }], isError: true };
            }
        }
    );

    // ── rename_table ──────────────────────────────────────────────────
    server.tool(
        "rename_table",
        "Rename a table.",
        {
            table: z.string().describe("Current table name"),
            newName: z.string().describe("New table name"),
            schema: z.string().optional().default("public").describe("Schema name. Default: public"),
        },
        async ({ table, newName, schema }) => {
            try {
                const sql = `ALTER TABLE "${schema}"."${table}" RENAME TO "${newName}"`;
                await query(sql);
                return {
                    content: [{ type: "text" as const, text: `Table "${schema}"."${table}" renamed to "${newName}".\n\nSQL:\n${sql}` }],
                };
            } catch (error: unknown) {
                const msg = error instanceof Error ? error.message : String(error);
                return { content: [{ type: "text" as const, text: `Error: ${msg}` }], isError: true };
            }
        }
    );

    // ── truncate_table ────────────────────────────────────────────────
    server.tool(
        "truncate_table",
        "Truncate (remove all rows from) a table.",
        {
            table: z.string().describe("Table name to truncate"),
            schema: z.string().optional().default("public").describe("Schema name. Default: public"),
            cascade: z.boolean().optional().default(false).describe("Use CASCADE"),
            restartIdentity: z.boolean().optional().default(false).describe("Restart sequences"),
        },
        async ({ table, schema, cascade, restartIdentity }) => {
            try {
                let sql = `TRUNCATE TABLE "${schema}"."${table}"`;
                if (restartIdentity) sql += " RESTART IDENTITY";
                if (cascade) sql += " CASCADE";
                await query(sql);
                return {
                    content: [{ type: "text" as const, text: `Table "${schema}"."${table}" truncated.\n\nSQL:\n${sql}` }],
                };
            } catch (error: unknown) {
                const msg = error instanceof Error ? error.message : String(error);
                return { content: [{ type: "text" as const, text: `Error: ${msg}` }], isError: true };
            }
        }
    );
}
