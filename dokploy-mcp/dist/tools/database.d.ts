import { DokployClient } from "../api-client.js";
export declare function getDatabaseTools(): ({
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            dockerImage: {
                type: string;
                description: string;
            };
            databaseName: {
                type: string;
                description: string;
            };
            databaseUser: {
                type: string;
                description: string;
            };
            databasePassword: {
                type: string;
                description: string;
            };
            name: {
                type: string;
                description: string;
            };
            environmentId: {
                type: string;
                description: string;
            };
        } | {
            dockerImage: {
                type: string;
                description: string;
            };
            databasePassword: {
                type: string;
                description: string;
            };
            name: {
                type: string;
                description: string;
            };
            environmentId: {
                type: string;
                description: string;
            };
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            [x: string]: {
                type: string;
                description: string;
            };
        };
        required: string[];
    };
})[];
export declare function handleDatabaseTool(client: DokployClient, name: string, args: Record<string, unknown>): Promise<unknown>;
//# sourceMappingURL=database.d.ts.map