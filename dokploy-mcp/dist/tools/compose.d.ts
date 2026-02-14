import { DokployClient } from "../api-client.js";
export declare function getComposeTools(): ({
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            name: {
                type: string;
                description: string;
            };
            environmentId: {
                type: string;
                description: string;
            };
            composeType: {
                type: string;
                description: string;
            };
            composeId?: undefined;
            description?: undefined;
            composeFile?: undefined;
            env?: undefined;
            sourceType?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            composeId: {
                type: string;
                description: string;
            };
            name?: undefined;
            environmentId?: undefined;
            composeType?: undefined;
            description?: undefined;
            composeFile?: undefined;
            env?: undefined;
            sourceType?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            composeId: {
                type: string;
                description: string;
            };
            name: {
                type: string;
                description: string;
            };
            description: {
                type: string;
                description: string;
            };
            composeFile: {
                type: string;
                description: string;
            };
            env: {
                type: string;
                description: string;
            };
            sourceType: {
                type: string;
                description: string;
            };
            environmentId?: undefined;
            composeType?: undefined;
        };
        required: string[];
    };
})[];
export declare function handleComposeTool(client: DokployClient, name: string, args: Record<string, unknown>): Promise<unknown>;
//# sourceMappingURL=compose.d.ts.map