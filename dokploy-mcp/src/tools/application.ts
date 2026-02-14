import { DokployClient } from "../api-client.js";

export function getApplicationTools() {
    return [
        {
            name: "app_create",
            description: "Create a new application inside a project environment. Use project_get or project_list to find the environmentId.",
            inputSchema: {
                type: "object" as const,
                properties: {
                    name: {
                        type: "string",
                        description: "Name of the application (alphanumeric, dots, hyphens, underscores; max 63 chars)",
                    },
                    environmentId: {
                        type: "string",
                        description: "The environment ID to create the application in (get from project_get or project_list)",
                    },
                },
                required: ["name", "environmentId"],
            },
        },
        {
            name: "app_get",
            description: "Get detailed information about a specific application.",
            inputSchema: {
                type: "object" as const,
                properties: {
                    applicationId: {
                        type: "string",
                        description: "The application ID",
                    },
                },
                required: ["applicationId"],
            },
        },
        {
            name: "app_deploy",
            description: "Deploy an application. Triggers a new deployment build.",
            inputSchema: {
                type: "object" as const,
                properties: {
                    applicationId: {
                        type: "string",
                        description: "The application ID to deploy",
                    },
                },
                required: ["applicationId"],
            },
        },
        {
            name: "app_redeploy",
            description: "Redeploy an application (rebuild and restart).",
            inputSchema: {
                type: "object" as const,
                properties: {
                    applicationId: {
                        type: "string",
                        description: "The application ID to redeploy",
                    },
                },
                required: ["applicationId"],
            },
        },
        {
            name: "app_start",
            description: "Start a stopped application.",
            inputSchema: {
                type: "object" as const,
                properties: {
                    applicationId: {
                        type: "string",
                        description: "The application ID to start",
                    },
                },
                required: ["applicationId"],
            },
        },
        {
            name: "app_stop",
            description: "Stop a running application.",
            inputSchema: {
                type: "object" as const,
                properties: {
                    applicationId: {
                        type: "string",
                        description: "The application ID to stop",
                    },
                },
                required: ["applicationId"],
            },
        },
        {
            name: "app_delete",
            description: "Delete an application permanently.",
            inputSchema: {
                type: "object" as const,
                properties: {
                    applicationId: {
                        type: "string",
                        description: "The application ID to delete",
                    },
                },
                required: ["applicationId"],
            },
        },
        {
            name: "app_update",
            description:
                "Update application settings (name, description, docker image, build args, etc.).",
            inputSchema: {
                type: "object" as const,
                properties: {
                    applicationId: {
                        type: "string",
                        description: "The application ID to update",
                    },
                    name: { type: "string", description: "New application name" },
                    description: { type: "string", description: "New description" },
                    dockerImage: { type: "string", description: "Docker image to use" },
                    buildArgs: { type: "string", description: "Build arguments" },
                    command: { type: "string", description: "Start command" },
                    env: { type: "string", description: "Environment variables as KEY=VALUE, one per line" },
                    memoryLimit: { type: "number", description: "Memory limit in bytes" },
                    cpuLimit: { type: "number", description: "CPU limit" },
                },
                required: ["applicationId"],
            },
        },
        {
            name: "app_save_environment",
            description:
                "Save/update environment variables for an application. Provide env as a string of KEY=VALUE pairs, one per line.",
            inputSchema: {
                type: "object" as const,
                properties: {
                    applicationId: {
                        type: "string",
                        description: "The application ID",
                    },
                    env: {
                        type: "string",
                        description:
                            "Environment variables as KEY=VALUE pairs, one per line",
                    },
                },
                required: ["applicationId", "env"],
            },
        },
        {
            name: "app_save_build_type",
            description:
                "Set the build type for an application (e.g., dockerfile, nixpacks, buildpacks, heroku_buildpacks).",
            inputSchema: {
                type: "object" as const,
                properties: {
                    applicationId: {
                        type: "string",
                        description: "The application ID",
                    },
                    buildType: {
                        type: "string",
                        description: "Build type: dockerfile, nixpacks, buildpacks, heroku_buildpacks",
                    },
                },
                required: ["applicationId", "buildType"],
            },
        },
        {
            name: "app_save_github_provider",
            description:
                "Connect a GitHub repository to an application for automatic deployments.",
            inputSchema: {
                type: "object" as const,
                properties: {
                    applicationId: {
                        type: "string",
                        description: "The application ID",
                    },
                    repository: {
                        type: "string",
                        description: "GitHub repository (owner/repo format)",
                    },
                    branch: {
                        type: "string",
                        description: "Branch to deploy from",
                    },
                    owner: {
                        type: "string",
                        description: "GitHub repository owner",
                    },
                    buildPath: {
                        type: "string",
                        description: "Build path / context directory (default: /)",
                    },
                    githubId: {
                        type: "string",
                        description: "GitHub App installation ID",
                    },
                },
                required: ["applicationId", "repository", "owner"],
            },
        },
        {
            name: "app_save_docker_provider",
            description: "Set up Docker image provider for an application.",
            inputSchema: {
                type: "object" as const,
                properties: {
                    applicationId: {
                        type: "string",
                        description: "The application ID",
                    },
                    dockerImage: {
                        type: "string",
                        description: "Docker image (e.g., nginx:latest)",
                    },
                },
                required: ["applicationId", "dockerImage"],
            },
        },
        {
            name: "app_save_git_provider",
            description: "Set up a custom Git repository as the source for an application.",
            inputSchema: {
                type: "object" as const,
                properties: {
                    applicationId: {
                        type: "string",
                        description: "The application ID",
                    },
                    customGitUrl: {
                        type: "string",
                        description: "Git repository URL",
                    },
                    customGitBranch: {
                        type: "string",
                        description: "Branch to deploy",
                    },
                    customGitBuildPath: {
                        type: "string",
                        description: "Build path / context directory",
                    },
                    customGitSSHKeyId: {
                        type: "string",
                        description: "SSH key ID for private repositories",
                    },
                },
                required: ["applicationId", "customGitUrl"],
            },
        },
        {
            name: "app_reload",
            description: "Reload an application (restart without rebuilding).",
            inputSchema: {
                type: "object" as const,
                properties: {
                    applicationId: {
                        type: "string",
                        description: "The application ID to reload",
                    },
                },
                required: ["applicationId"],
            },
        },
        {
            name: "app_monitoring",
            description: "Get monitoring stats (CPU, memory) for an application.",
            inputSchema: {
                type: "object" as const,
                properties: {
                    applicationId: {
                        type: "string",
                        description: "The application ID",
                    },
                },
                required: ["applicationId"],
            },
        },
    ];
}

export async function handleApplicationTool(
    client: DokployClient,
    name: string,
    args: Record<string, unknown>
): Promise<unknown> {
    switch (name) {
        case "app_create":
            return client.post("application.create", {
                name: args.name,
                environmentId: args.environmentId,
            });

        case "app_get":
            return client.get("application.one", {
                applicationId: args.applicationId as string,
            });

        case "app_deploy":
            return client.post("application.deploy", {
                applicationId: args.applicationId,
            });

        case "app_redeploy":
            return client.post("application.redeploy", {
                applicationId: args.applicationId,
            });

        case "app_start":
            return client.post("application.start", {
                applicationId: args.applicationId,
            });

        case "app_stop":
            return client.post("application.stop", {
                applicationId: args.applicationId,
            });

        case "app_delete":
            return client.post("application.delete", {
                applicationId: args.applicationId,
            });

        case "app_update": {
            const { applicationId, ...rest } = args;
            return client.post("application.update", {
                applicationId,
                ...rest,
            });
        }

        case "app_save_environment":
            return client.post("application.saveEnvironment", {
                applicationId: args.applicationId,
                env: args.env,
            });

        case "app_save_build_type":
            return client.post("application.saveBuildType", {
                applicationId: args.applicationId,
                buildType: args.buildType,
            });

        case "app_save_github_provider":
            return client.post("application.saveGithubProvider", {
                applicationId: args.applicationId,
                repository: args.repository,
                owner: args.owner,
                ...(args.branch ? { branch: args.branch } : {}),
                ...(args.buildPath ? { buildPath: args.buildPath } : {}),
                ...(args.githubId ? { githubId: args.githubId } : {}),
            });

        case "app_save_docker_provider":
            return client.post("application.saveDockerProvider", {
                applicationId: args.applicationId,
                dockerImage: args.dockerImage,
            });

        case "app_save_git_provider":
            return client.post("application.saveGitProvider", {
                applicationId: args.applicationId,
                customGitUrl: args.customGitUrl,
                ...(args.customGitBranch ? { customGitBranch: args.customGitBranch } : {}),
                ...(args.customGitBuildPath ? { customGitBuildPath: args.customGitBuildPath } : {}),
                ...(args.customGitSSHKeyId ? { customGitSSHKeyId: args.customGitSSHKeyId } : {}),
            });

        case "app_reload":
            return client.post("application.reload", {
                applicationId: args.applicationId,
            });

        case "app_monitoring":
            return client.get("application.readAppMonitoring", {
                applicationId: args.applicationId as string,
            });

        default:
            throw new Error(`Unknown application tool: ${name}`);
    }
}
