import { DokployClient } from "../api-client.js";
export declare function getDomainTools(): ({
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            applicationId: {
                type: string;
                description: string;
            };
            composeId: {
                type: string;
                description: string;
            };
            host: {
                type: string;
                description: string;
            };
            port: {
                type: string;
                description: string;
            };
            https: {
                type: string;
                description: string;
            };
            certificateType: {
                type: string;
                description: string;
            };
            path: {
                type: string;
                description: string;
            };
            serviceName: {
                type: string;
                description: string;
            };
            domainId?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            domainId: {
                type: string;
                description: string;
            };
            applicationId?: undefined;
            composeId?: undefined;
            host?: undefined;
            port?: undefined;
            https?: undefined;
            certificateType?: undefined;
            path?: undefined;
            serviceName?: undefined;
        };
        required: string[];
    };
} | {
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
            host?: undefined;
            port?: undefined;
            https?: undefined;
            certificateType?: undefined;
            path?: undefined;
            serviceName?: undefined;
            domainId?: undefined;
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
            host?: undefined;
            port?: undefined;
            https?: undefined;
            certificateType?: undefined;
            path?: undefined;
            serviceName?: undefined;
            domainId?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            domainId: {
                type: string;
                description: string;
            };
            host: {
                type: string;
                description: string;
            };
            port: {
                type: string;
                description: string;
            };
            https: {
                type: string;
                description: string;
            };
            certificateType: {
                type: string;
                description: string;
            };
            path: {
                type: string;
                description: string;
            };
            applicationId?: undefined;
            composeId?: undefined;
            serviceName?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            applicationId: {
                type: string;
                description: string;
            };
            composeId: {
                type: string;
                description: string;
            };
            host?: undefined;
            port?: undefined;
            https?: undefined;
            certificateType?: undefined;
            path?: undefined;
            serviceName?: undefined;
            domainId?: undefined;
        };
        required: never[];
    };
})[];
export declare function handleDomainTool(client: DokployClient, name: string, args: Record<string, unknown>): Promise<unknown>;
//# sourceMappingURL=domain.d.ts.map