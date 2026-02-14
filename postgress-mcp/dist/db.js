import pg from "pg";
let pool = null;
export function getPool() {
    if (!pool) {
        const connectionString = process.env.DATABASE_URL;
        if (connectionString) {
            pool = new pg.Pool({ connectionString });
        }
        else {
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
export async function query(sql, params) {
    const p = getPool();
    return p.query(sql, params);
}
export async function closePool() {
    if (pool) {
        await pool.end();
        pool = null;
    }
}
//# sourceMappingURL=db.js.map