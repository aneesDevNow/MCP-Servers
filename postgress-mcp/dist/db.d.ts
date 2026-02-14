import pg from "pg";
export declare function getPool(): pg.Pool;
export declare function query(sql: string, params?: unknown[]): Promise<pg.QueryResult>;
export declare function closePool(): Promise<void>;
//# sourceMappingURL=db.d.ts.map