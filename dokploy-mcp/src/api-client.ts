/**
 * Dokploy API Client
 * Generic HTTP client wrapping the Dokploy tRPC-style REST API.
 */

export interface DokployConfig {
    apiUrl: string;
    apiKey: string;
}

export function getConfig(): DokployConfig {
    const apiUrl = process.env.DOKPLOY_API_URL;
    const apiKey = process.env.DOKPLOY_API_KEY;

    if (!apiUrl || !apiKey) {
        throw new Error(
            "DOKPLOY_API_URL and DOKPLOY_API_KEY environment variables are required"
        );
    }

    return {
        apiUrl: apiUrl.replace(/\/+$/, ""),
        apiKey,
    };
}

export class DokployClient {
    private baseUrl: string;
    private apiKey: string;

    constructor(config: DokployConfig) {
        this.baseUrl = config.apiUrl;
        this.apiKey = config.apiKey;
    }

    /**
     * Make a GET request to the Dokploy API.
     * Used for read operations (e.g., project.all, application.one).
     */
    async get<T = unknown>(
        endpoint: string,
        params?: Record<string, string>
    ): Promise<T> {
        const url = new URL(`/api/${endpoint}`, this.baseUrl);
        if (params) {
            for (const [key, value] of Object.entries(params)) {
                if (value !== undefined && value !== null) {
                    url.searchParams.set(key, value);
                }
            }
        }

        const response = await fetch(url.toString(), {
            method: "GET",
            headers: {
                Accept: "application/json",
                "x-api-key": this.apiKey,
            },
        });

        if (!response.ok) {
            const errorBody = await response.text();
            throw new Error(
                `Dokploy API error (${response.status}): ${errorBody}`
            );
        }

        return response.json() as Promise<T>;
    }

    /**
     * Make a POST request to the Dokploy API.
     * Used for mutations (e.g., project.create, application.deploy).
     */
    async post<T = unknown>(
        endpoint: string,
        body?: Record<string, unknown>
    ): Promise<T> {
        const url = new URL(`/api/${endpoint}`, this.baseUrl);

        const response = await fetch(url.toString(), {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                "x-api-key": this.apiKey,
            },
            body: body ? JSON.stringify(body) : undefined,
        });

        if (!response.ok) {
            const errorBody = await response.text();
            throw new Error(
                `Dokploy API error (${response.status}): ${errorBody}`
            );
        }

        const text = await response.text();
        if (!text) return {} as T;

        try {
            return JSON.parse(text) as T;
        } catch {
            return text as unknown as T;
        }
    }
}
