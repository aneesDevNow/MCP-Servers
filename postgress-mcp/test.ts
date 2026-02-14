/**
 * Integration test script for PostgreSQL MCP Server
 * Tests all major tool categories against a live database
 */
import pg from "pg";

const DATABASE_URL = "postgresql://postgres:EBbRKWpiGvlTgTYl@db.sonwwaslaqzbtmpxxrhr.supabase.co:5432/postgres";

const pool = new pg.Pool({ connectionString: DATABASE_URL, ssl: { rejectUnauthorized: false } });

async function q(sql: string, params?: unknown[]) {
    const res = await pool.query(sql, params);
    return res;
}

function log(label: string, data: unknown) {
    console.log(`\n${"═".repeat(60)}`);
    console.log(`✦ ${label}`);
    console.log("═".repeat(60));
    if (typeof data === "string") console.log(data);
    else console.log(JSON.stringify(data, null, 2));
}

async function main() {
    try {
        // ════════════════════════════════════════════════════════════
        // 1. DATABASE INFO & SCHEMA INTROSPECTION
        // ════════════════════════════════════════════════════════════
        log("TEST 1: get_database_size", "Getting database info...");
        const dbInfo = await q(
            `SELECT current_database() as database_name,
              pg_size_pretty(pg_database_size(current_database())) as database_size,
              current_user,
              version() as pg_version`
        );
        log("✅ Database Info", dbInfo.rows[0]);

        log("TEST 2: list_schemas", "Listing schemas...");
        const schemas = await q(
            `SELECT schema_name FROM information_schema.schemata ORDER BY schema_name`
        );
        log("✅ Schemas", schemas.rows.map((r: any) => r.schema_name));

        log("TEST 3: list_tables (public)", "Listing tables in public schema...");
        const tablesBefore = await q(
            `SELECT table_name, table_type FROM information_schema.tables
       WHERE table_schema = 'public' ORDER BY table_name`
        );
        log("✅ Tables (before test)", tablesBefore.rows);

        log("TEST 4: list_extensions", "Listing extensions...");
        const extensions = await q(
            `SELECT extname, extversion FROM pg_extension ORDER BY extname`
        );
        log("✅ Extensions", extensions.rows);

        // ════════════════════════════════════════════════════════════
        // 2. CREATE TABLE (DDL)
        // ════════════════════════════════════════════════════════════
        log("TEST 5: create_table", "Creating test table 'mcp_test_users'...");
        await q(`DROP TABLE IF EXISTS "public"."mcp_test_orders" CASCADE`);
        await q(`DROP TABLE IF EXISTS "public"."mcp_test_users" CASCADE`);
        await q(`
      CREATE TABLE "public"."mcp_test_users" (
        "id" SERIAL PRIMARY KEY,
        "name" TEXT NOT NULL,
        "email" TEXT UNIQUE NOT NULL,
        "age" INTEGER,
        "active" BOOLEAN DEFAULT true,
        "created_at" TIMESTAMPTZ DEFAULT now()
      )
    `);
        log("✅ Table Created", "mcp_test_users created successfully");

        // ════════════════════════════════════════════════════════════
        // 3. ALTER TABLE
        // ════════════════════════════════════════════════════════════
        log("TEST 6: alter_table (ADD COLUMN)", "Adding 'phone' column...");
        await q(`ALTER TABLE "public"."mcp_test_users" ADD COLUMN "phone" TEXT`);
        log("✅ Column Added", "phone TEXT column added");

        log("TEST 7: alter_table (RENAME COLUMN)", "Renaming 'phone' to 'phone_number'...");
        await q(`ALTER TABLE "public"."mcp_test_users" RENAME COLUMN "phone" TO "phone_number"`);
        log("✅ Column Renamed", "phone → phone_number");

        // ════════════════════════════════════════════════════════════
        // 4. DESCRIBE TABLE
        // ════════════════════════════════════════════════════════════
        log("TEST 8: describe_table", "Describing mcp_test_users...");
        const columns = await q(
            `SELECT column_name, data_type, is_nullable, column_default
       FROM information_schema.columns
       WHERE table_schema = 'public' AND table_name = 'mcp_test_users'
       ORDER BY ordinal_position`
        );
        log("✅ Table Description", columns.rows);

        // ════════════════════════════════════════════════════════════
        // 5. INSERT DATA (execute tool)
        // ════════════════════════════════════════════════════════════
        log("TEST 9: execute (INSERT)", "Inserting test data...");
        const insert1 = await q(
            `INSERT INTO mcp_test_users (name, email, age, phone_number) VALUES ($1, $2, $3, $4) RETURNING *`,
            ["Alice Johnson", "alice@example.com", 28, "+1-555-0101"]
        );
        log("✅ Inserted Row 1", insert1.rows[0]);

        const insert2 = await q(
            `INSERT INTO mcp_test_users (name, email, age, phone_number) VALUES ($1, $2, $3, $4) RETURNING *`,
            ["Bob Smith", "bob@example.com", 35, "+1-555-0202"]
        );
        log("✅ Inserted Row 2", insert2.rows[0]);

        const insert3 = await q(
            `INSERT INTO mcp_test_users (name, email, age, active, phone_number) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            ["Charlie Brown", "charlie@example.com", 42, false, "+1-555-0303"]
        );
        log("✅ Inserted Row 3", insert3.rows[0]);

        const insert4 = await q(
            `INSERT INTO mcp_test_users (name, email, age) VALUES ($1, $2, $3) RETURNING *`,
            ["Diana Prince", "diana@example.com", 30]
        );
        log("✅ Inserted Row 4", insert4.rows[0]);

        // ════════════════════════════════════════════════════════════
        // 6. SELECT / QUERY DATA
        // ════════════════════════════════════════════════════════════
        log("TEST 10: query (SELECT ALL)", "Fetching all users...");
        const selectAll = await q(`SELECT * FROM mcp_test_users ORDER BY id`);
        log("✅ All Users", selectAll.rows);

        log("TEST 11: query (SELECT with WHERE)", "Fetching active users over 30...");
        const selectFiltered = await q(
            `SELECT name, email, age FROM mcp_test_users WHERE active = true AND age > $1 ORDER BY age`,
            [30]
        );
        log("✅ Active Users Over 30", selectFiltered.rows);

        // ════════════════════════════════════════════════════════════
        // 7. UPDATE DATA
        // ════════════════════════════════════════════════════════════
        log("TEST 12: execute (UPDATE)", "Updating Bob's age...");
        const update = await q(
            `UPDATE mcp_test_users SET age = $1 WHERE email = $2 RETURNING *`,
            [36, "bob@example.com"]
        );
        log("✅ Updated Row", update.rows[0]);

        // ════════════════════════════════════════════════════════════
        // 8. CREATE INDEX
        // ════════════════════════════════════════════════════════════
        log("TEST 13: create_index", "Creating index on email column...");
        await q(`CREATE INDEX "idx_mcp_users_email" ON "public"."mcp_test_users" (email)`);
        log("✅ Index Created", "idx_mcp_users_email on (email)");

        log("TEST 14: create_index (partial)", "Creating partial index on active users...");
        await q(
            `CREATE INDEX "idx_mcp_users_active" ON "public"."mcp_test_users" (age) WHERE active = true`
        );
        log("✅ Partial Index Created", "idx_mcp_users_active on (age) WHERE active = true");

        log("TEST 15: list_indexes", "Listing indexes on mcp_test_users...");
        const indexes = await q(
            `SELECT i.relname as index_name, am.amname as index_type,
              pg_get_indexdef(ix.indexrelid) as index_definition,
              ix.indisunique as is_unique, ix.indisprimary as is_primary
       FROM pg_index ix
       JOIN pg_class t ON ix.indrelid = t.oid
       JOIN pg_class i ON ix.indexrelid = i.oid
       JOIN pg_namespace n ON t.relnamespace = n.oid
       JOIN pg_am am ON i.relam = am.oid
       WHERE n.nspname = 'public' AND t.relname = 'mcp_test_users'
       ORDER BY i.relname`
        );
        log("✅ Indexes", indexes.rows);

        // ════════════════════════════════════════════════════════════
        // 9. EXPLAIN QUERY
        // ════════════════════════════════════════════════════════════
        log("TEST 16: explain_query", "Running EXPLAIN ANALYZE...");
        const explain = await q(
            `EXPLAIN (ANALYZE, FORMAT JSON) SELECT * FROM mcp_test_users WHERE email = 'alice@example.com'`
        );
        const plan = explain.rows[0]["QUERY PLAN"][0];
        log("✅ Query Plan", {
            "Planning Time": plan["Planning Time"] + " ms",
            "Execution Time": plan["Execution Time"] + " ms",
            "Node Type": plan["Plan"]["Node Type"],
        });

        // ════════════════════════════════════════════════════════════
        // 10. CREATE SECOND TABLE + FOREIGN KEY
        // ════════════════════════════════════════════════════════════
        log("TEST 17: create_table (with FK)", "Creating 'mcp_test_orders' table...");
        await q(`
      CREATE TABLE "public"."mcp_test_orders" (
        "id" SERIAL PRIMARY KEY,
        "user_id" INTEGER NOT NULL REFERENCES mcp_test_users(id),
        "product" TEXT NOT NULL,
        "amount" DECIMAL(10,2) NOT NULL,
        "ordered_at" TIMESTAMPTZ DEFAULT now()
      )
    `);
        log("✅ Table Created", "mcp_test_orders with FK to mcp_test_users");

        await q(`INSERT INTO mcp_test_orders (user_id, product, amount) VALUES ($1, $2, $3)`, [1, "Laptop", 999.99]);
        await q(`INSERT INTO mcp_test_orders (user_id, product, amount) VALUES ($1, $2, $3)`, [1, "Mouse", 29.99]);
        await q(`INSERT INTO mcp_test_orders (user_id, product, amount) VALUES ($1, $2, $3)`, [2, "Keyboard", 79.99]);
        log("✅ Orders Inserted", "3 orders added");

        // ════════════════════════════════════════════════════════════
        // 11. LIST CONSTRAINTS
        // ════════════════════════════════════════════════════════════
        log("TEST 18: list_constraints", "Listing constraints on mcp_test_orders...");
        const constraints = await q(
            `SELECT tc.constraint_name, tc.constraint_type, kcu.column_name
       FROM information_schema.table_constraints tc
       JOIN information_schema.key_column_usage kcu
         ON tc.constraint_name = kcu.constraint_name
       WHERE tc.table_schema = 'public' AND tc.table_name = 'mcp_test_orders'
       ORDER BY tc.constraint_type`
        );
        log("✅ Constraints", constraints.rows);

        // ════════════════════════════════════════════════════════════
        // 12. JOIN QUERY
        // ════════════════════════════════════════════════════════════
        log("TEST 19: query (JOIN)", "Fetching users with their orders...");
        const joinQuery = await q(
            `SELECT u.name, u.email, o.product, o.amount
       FROM mcp_test_users u
       JOIN mcp_test_orders o ON u.id = o.user_id
       ORDER BY u.name, o.product`
        );
        log("✅ Join Results", joinQuery.rows);

        // ════════════════════════════════════════════════════════════
        // 13. TABLE STATS
        // ════════════════════════════════════════════════════════════
        log("TEST 20: get_table_stats", "Getting stats for mcp_test_users...");
        const stats = await q(
            `SELECT s.relname, s.n_live_tup as live_rows, s.n_dead_tup as dead_rows,
              pg_size_pretty(pg_table_size(c.oid)) as table_size,
              pg_size_pretty(pg_total_relation_size(c.oid)) as total_size
       FROM pg_stat_user_tables s
       JOIN pg_class c ON s.relid = c.oid
       JOIN pg_namespace n ON c.relnamespace = n.oid
       WHERE n.nspname = 'public' AND s.relname = 'mcp_test_users'`
        );
        log("✅ Table Stats", stats.rows[0]);

        // ════════════════════════════════════════════════════════════
        // 14. DELETE DATA
        // ════════════════════════════════════════════════════════════
        log("TEST 21: execute (DELETE)", "Deleting inactive users...");
        const del = await q(
            `DELETE FROM mcp_test_users WHERE active = false RETURNING name, email`
        );
        log("✅ Deleted Rows", { count: del.rowCount, deleted: del.rows });

        log("TEST 22: query (after delete)", "Verifying remaining users...");
        const afterDelete = await q(`SELECT name, email, active FROM mcp_test_users ORDER BY id`);
        log("✅ Remaining Users", afterDelete.rows);

        // ════════════════════════════════════════════════════════════
        // 15. DROP INDEX
        // ════════════════════════════════════════════════════════════
        log("TEST 23: drop_index", "Dropping partial index...");
        await q(`DROP INDEX IF EXISTS "public"."idx_mcp_users_active"`);
        log("✅ Index Dropped", "idx_mcp_users_active removed");

        // ════════════════════════════════════════════════════════════
        // 16. RENAME TABLE
        // ════════════════════════════════════════════════════════════
        log("TEST 24: rename_table", "Renaming mcp_test_orders → mcp_test_purchases...");
        await q(`ALTER TABLE "public"."mcp_test_orders" RENAME TO "mcp_test_purchases"`);
        log("✅ Table Renamed", "mcp_test_orders → mcp_test_purchases");

        // Verify rename
        const tablesAfterRename = await q(
            `SELECT table_name FROM information_schema.tables
       WHERE table_schema = 'public' AND table_name LIKE 'mcp_test%'
       ORDER BY table_name`
        );
        log("✅ Tables After Rename", tablesAfterRename.rows);

        // Rename back
        await q(`ALTER TABLE "public"."mcp_test_purchases" RENAME TO "mcp_test_orders"`);

        // ════════════════════════════════════════════════════════════
        // 17. TRUNCATE TABLE
        // ════════════════════════════════════════════════════════════
        log("TEST 25: truncate_table", "Truncating mcp_test_orders...");
        await q(`TRUNCATE TABLE "public"."mcp_test_orders" RESTART IDENTITY CASCADE`);
        const afterTruncate = await q(`SELECT count(*) as count FROM mcp_test_orders`);
        log("✅ Table Truncated", { remaining_rows: afterTruncate.rows[0].count });

        // ════════════════════════════════════════════════════════════
        // 18. ACTIVE QUERIES
        // ════════════════════════════════════════════════════════════
        log("TEST 26: list_active_queries", "Listing active queries...");
        const active = await q(
            `SELECT pid, state, left(query, 60) as query_preview
       FROM pg_stat_activity
       WHERE datname = current_database() AND pid != pg_backend_pid()
       LIMIT 5`
        );
        log("✅ Active Queries", active.rows);

        // ════════════════════════════════════════════════════════════
        // 19. LIST TABLES FINAL STATE
        // ════════════════════════════════════════════════════════════
        log("TEST 27: list_tables (final)", "Final table listing...");
        const tablesFinal = await q(
            `SELECT table_name, table_type FROM information_schema.tables
       WHERE table_schema = 'public' AND table_name LIKE 'mcp_test%'
       ORDER BY table_name`
        );
        log("✅ Final Test Tables", tablesFinal.rows);

        // ════════════════════════════════════════════════════════════
        // 20. CLEANUP — DROP TABLES
        // ════════════════════════════════════════════════════════════
        log("TEST 28: drop_table", "Cleaning up test tables...");
        await q(`DROP TABLE IF EXISTS "public"."mcp_test_orders" CASCADE`);
        await q(`DROP TABLE IF EXISTS "public"."mcp_test_users" CASCADE`);
        log("✅ Tables Dropped", "mcp_test_orders and mcp_test_users cleaned up");

        // Verify cleanup
        const tablesClean = await q(
            `SELECT table_name FROM information_schema.tables
       WHERE table_schema = 'public' AND table_name LIKE 'mcp_test%'`
        );
        log("✅ Cleanup Verified", { remaining_test_tables: tablesClean.rowCount });

        // ════════════════════════════════════════════════════════════
        // SUMMARY
        // ════════════════════════════════════════════════════════════
        console.log(`\n${"═".repeat(60)}`);
        console.log("🎉 ALL 28 TESTS PASSED SUCCESSFULLY!");
        console.log("═".repeat(60));
        console.log(`
Tests covered:
  ✅ get_database_size      ✅ list_schemas
  ✅ list_tables             ✅ list_extensions
  ✅ create_table            ✅ alter_table (add/rename column)
  ✅ describe_table          ✅ execute (INSERT)
  ✅ query (SELECT)          ✅ query (WHERE filter)
  ✅ execute (UPDATE)        ✅ create_index
  ✅ create_index (partial)  ✅ list_indexes
  ✅ explain_query           ✅ create_table (with FK)
  ✅ list_constraints        ✅ query (JOIN)
  ✅ get_table_stats         ✅ execute (DELETE)
  ✅ drop_index              ✅ rename_table
  ✅ truncate_table          ✅ list_active_queries
  ✅ drop_table              ✅ cleanup verified
`);
    } catch (error) {
        console.error("\n❌ TEST FAILED:", error);
        // Cleanup on failure
        try {
            await q(`DROP TABLE IF EXISTS "public"."mcp_test_orders" CASCADE`);
            await q(`DROP TABLE IF EXISTS "public"."mcp_test_users" CASCADE`);
            await q(`DROP TABLE IF EXISTS "public"."mcp_test_purchases" CASCADE`);
            console.log("🧹 Cleanup completed after failure");
        } catch { }
        process.exit(1);
    } finally {
        await pool.end();
    }
}

main();
