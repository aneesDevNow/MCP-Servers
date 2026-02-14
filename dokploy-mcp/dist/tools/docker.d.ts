import { DokployClient } from "../api-client.js";
export declare function getDockerTools(): ({
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            serverId: {
                type: string;
                description: string;
            };
            appName?: undefined;
            appType?: undefined;
            containerId?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            appName: {
                type: string;
                description: string;
            };
            appType: {
                type: string;
                description: string;
            };
            serverId: {
                type: string;
                description: string;
            };
            containerId?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            containerId: {
                type: string;
                description: string;
            };
            serverId: {
                type: string;
                description: string;
            };
            appName?: undefined;
            appType?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            containerId: {
                type: string;
                description: string;
            };
            serverId?: undefined;
            appName?: undefined;
            appType?: undefined;
        };
        required: string[];
    };
})[];
export declare function handleDockerTool(client: DokployClient, name: string, args: Record<string, unknown>): Promise<unknown>;
//# sourceMappingURL=docker.d.ts.map