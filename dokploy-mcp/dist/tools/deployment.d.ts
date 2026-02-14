import { DokployClient } from "../api-client.js";
export declare function getDeploymentTools(): ({
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            applicationId: {
                type: string;
                description: string;
            };
            composeId?: undefined;
            serverId?: undefined;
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
            applicationId?: undefined;
            serverId?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            serverId: {
                type: string;
                description: string;
            };
            applicationId?: undefined;
            composeId?: undefined;
        };
        required: string[];
    };
})[];
export declare function handleDeploymentTool(client: DokployClient, name: string, args: Record<string, unknown>): Promise<unknown>;
//# sourceMappingURL=deployment.d.ts.map