import { DokployClient } from "../api-client.js";
export declare function getApplicationTools(): ({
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
            applicationId?: undefined;
            description?: undefined;
            dockerImage?: undefined;
            buildArgs?: undefined;
            command?: undefined;
            env?: undefined;
            memoryLimit?: undefined;
            cpuLimit?: undefined;
            buildType?: undefined;
            repository?: undefined;
            branch?: undefined;
            owner?: undefined;
            buildPath?: undefined;
            githubId?: undefined;
            customGitUrl?: undefined;
            customGitBranch?: undefined;
            customGitBuildPath?: undefined;
            customGitSSHKeyId?: undefined;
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
            name?: undefined;
            environmentId?: undefined;
            description?: undefined;
            dockerImage?: undefined;
            buildArgs?: undefined;
            command?: undefined;
            env?: undefined;
            memoryLimit?: undefined;
            cpuLimit?: undefined;
            buildType?: undefined;
            repository?: undefined;
            branch?: undefined;
            owner?: undefined;
            buildPath?: undefined;
            githubId?: undefined;
            customGitUrl?: undefined;
            customGitBranch?: undefined;
            customGitBuildPath?: undefined;
            customGitSSHKeyId?: undefined;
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
            name: {
                type: string;
                description: string;
            };
            description: {
                type: string;
                description: string;
            };
            dockerImage: {
                type: string;
                description: string;
            };
            buildArgs: {
                type: string;
                description: string;
            };
            command: {
                type: string;
                description: string;
            };
            env: {
                type: string;
                description: string;
            };
            memoryLimit: {
                type: string;
                description: string;
            };
            cpuLimit: {
                type: string;
                description: string;
            };
            environmentId?: undefined;
            buildType?: undefined;
            repository?: undefined;
            branch?: undefined;
            owner?: undefined;
            buildPath?: undefined;
            githubId?: undefined;
            customGitUrl?: undefined;
            customGitBranch?: undefined;
            customGitBuildPath?: undefined;
            customGitSSHKeyId?: undefined;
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
            env: {
                type: string;
                description: string;
            };
            name?: undefined;
            environmentId?: undefined;
            description?: undefined;
            dockerImage?: undefined;
            buildArgs?: undefined;
            command?: undefined;
            memoryLimit?: undefined;
            cpuLimit?: undefined;
            buildType?: undefined;
            repository?: undefined;
            branch?: undefined;
            owner?: undefined;
            buildPath?: undefined;
            githubId?: undefined;
            customGitUrl?: undefined;
            customGitBranch?: undefined;
            customGitBuildPath?: undefined;
            customGitSSHKeyId?: undefined;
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
            buildType: {
                type: string;
                description: string;
            };
            name?: undefined;
            environmentId?: undefined;
            description?: undefined;
            dockerImage?: undefined;
            buildArgs?: undefined;
            command?: undefined;
            env?: undefined;
            memoryLimit?: undefined;
            cpuLimit?: undefined;
            repository?: undefined;
            branch?: undefined;
            owner?: undefined;
            buildPath?: undefined;
            githubId?: undefined;
            customGitUrl?: undefined;
            customGitBranch?: undefined;
            customGitBuildPath?: undefined;
            customGitSSHKeyId?: undefined;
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
            repository: {
                type: string;
                description: string;
            };
            branch: {
                type: string;
                description: string;
            };
            owner: {
                type: string;
                description: string;
            };
            buildPath: {
                type: string;
                description: string;
            };
            githubId: {
                type: string;
                description: string;
            };
            name?: undefined;
            environmentId?: undefined;
            description?: undefined;
            dockerImage?: undefined;
            buildArgs?: undefined;
            command?: undefined;
            env?: undefined;
            memoryLimit?: undefined;
            cpuLimit?: undefined;
            buildType?: undefined;
            customGitUrl?: undefined;
            customGitBranch?: undefined;
            customGitBuildPath?: undefined;
            customGitSSHKeyId?: undefined;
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
            dockerImage: {
                type: string;
                description: string;
            };
            name?: undefined;
            environmentId?: undefined;
            description?: undefined;
            buildArgs?: undefined;
            command?: undefined;
            env?: undefined;
            memoryLimit?: undefined;
            cpuLimit?: undefined;
            buildType?: undefined;
            repository?: undefined;
            branch?: undefined;
            owner?: undefined;
            buildPath?: undefined;
            githubId?: undefined;
            customGitUrl?: undefined;
            customGitBranch?: undefined;
            customGitBuildPath?: undefined;
            customGitSSHKeyId?: undefined;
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
            customGitUrl: {
                type: string;
                description: string;
            };
            customGitBranch: {
                type: string;
                description: string;
            };
            customGitBuildPath: {
                type: string;
                description: string;
            };
            customGitSSHKeyId: {
                type: string;
                description: string;
            };
            name?: undefined;
            environmentId?: undefined;
            description?: undefined;
            dockerImage?: undefined;
            buildArgs?: undefined;
            command?: undefined;
            env?: undefined;
            memoryLimit?: undefined;
            cpuLimit?: undefined;
            buildType?: undefined;
            repository?: undefined;
            branch?: undefined;
            owner?: undefined;
            buildPath?: undefined;
            githubId?: undefined;
        };
        required: string[];
    };
})[];
export declare function handleApplicationTool(client: DokployClient, name: string, args: Record<string, unknown>): Promise<unknown>;
//# sourceMappingURL=application.d.ts.map