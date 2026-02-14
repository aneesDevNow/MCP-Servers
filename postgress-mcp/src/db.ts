import pg from "pg";

let pool: pg.Pool | null = null;

export function getPool(): pg.Pool {
    if (!pool) {
        const connectionString = process.env.DATABASE_URL;

        if (connectionString) {
            pool = new pg.Pool({ connectionString });
        } else {
            pool = new pg.Pool({
                host: process.env.PGHOST || "localhost",
                port: parseInt(process.env.PGPORT || "5432", 10),
                database: process.env.PGDATABASE || "postgres",
                user: process.env.PGUSER || "postgres",
                password: process.env.PGPASSWORD || "",
                ssl: process.env.PGSSL === "true" ? { rejectUnauthorized: false } : undefined,
            });
        }
    }
    return pool;
}

export async function query(sql: string, params?: unknown[]): Promise<pg.QueryResult> {
    const p = getPool();
    return p.query(sql, params);
}

export async function closePool(): Promise<void> {
    if (pool) {
        await pool.end();
        pool = null;
    }
}
