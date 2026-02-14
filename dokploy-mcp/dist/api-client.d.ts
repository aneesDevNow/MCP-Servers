/**
 * Dokploy API Client
 * Generic HTTP client wrapping the Dokploy tRPC-style REST API.
 */
export interface DokployConfig {
    apiUrl: string;
    apiKey: string;
}
export declare function getConfig(): DokployConfig;
export declare class DokployClient {
    private baseUrl;
    private apiKey;
    constructor(config: DokployConfig);
    /**
     * Make a GET request to the Dokploy API.
     * Used for read operations (e.g., project.all, application.one).
     */
    get<T = unknown>(endpoint: string, params?: Record<string, string>): Promise<T>;
    /**
     * Make a POST request to the Dokploy API.
     * Used for mutations (e.g., project.create, application.deploy).
     */
    post<T = unknown>(endpoint: string, body?: Record<string, unknown>): Promise<T>;
}
//# sourceMappingURL=api-client.d.ts.map