import { DokployClient } from "../api-client.js";

const DB_TYPES = ["postgres", "mysql", "mariadb", "mongo", "redis"] as const;
type DbType = (typeof DB_TYPES)[number];

const DB_LABELS: Record<DbType, string> = {
    postgres: "PostgreSQL",
    mysql: "MySQL",
    mariadb: "MariaDB",
    mongo: "MongoDB",
    redis: "Redis",
};

// Map tool DB type names to the Dokploy API resource names
const DB_API_NAMES: Record<DbType, string> = {
    postgres: "postgres",
    mysql: "mysql",
    mariadb: "mariadb",
    mongo: "mongo",
    redis: "redis",
};

export function getDatabaseTools() {
    const tools = [];

    for (const dbType of DB_TYPES) {
        const label = DB_LABELS[dbType];

        tools.push(
            {
                name: `db_${dbType}_create`,
                description: `Create a new ${label} database in a project environment. Use project_get or project_list to find the environmentId.`,
                inputSchema: {
                    type: "object" as const,
                    properties: {
                        name: {
                            type: "string",
                            description: `Name of the ${label} database`,
                        },
                        environmentId: {
                            type: "string",
                            description: "The environment ID to create the database in (get from project_get or project_list)",
                        },
                        ...(dbType !== "redis"
                            ? {
                                databaseName: {
                                    type: "string",
                                    description: "Database name to create inside the server",
                                },
                                databaseUser: {
                                    type: "string",
                                    description: "Database user",
                                },
                                databasePassword: {
                                    type: "string",
                                    description: "Database password",
                                },
                            }
                            : {
                                databasePassword: {
                                    type: "string",
                                    description: "Redis password",
                                },
                            }),
                        dockerImage: {
                            type: "string",
                            description: `Docker image (default: ${label.toLowerCase()}:latest)`,
                        },
                    },
                    required: ["name", "environmentId"],
                },
            },
            {
                name: `db_${dbType}_delete`,
                description: `Delete a ${label} database permanently.`,
                inputSchema: {
                    type: "object" as const,
                    properties: {
                        [`${dbType}Id`]: {
                            type: "string",
                            description: `The ${label} database ID to delete`,
                        },
                    },
                    required: [`${dbType}Id`],
                },
            },
            {
                name: `db_${dbType}_deploy`,
                description: `Deploy/start a ${label} database.`,
                inputSchema: {
                    type: "object" as const,
                    properties: {
                        [`${dbType}Id`]: {
                            type: "string",
                            description: `The ${label} database ID to deploy`,
                        },
                    },
                    required: [`${dbType}Id`],
                },
            },
            {
                name: `db_${dbType}_stop`,
                description: `Stop a running ${label} database.`,
                inputSchema: {
                    type: "object" as const,
                    properties: {
                        [`${dbType}Id`]: {
                            type: "string",
                            description: `The ${label} database ID to stop`,
                        },
                    },
                    required: [`${dbType}Id`],
                },
            }
        );
    }

    return tools;
}

export async function handleDatabaseTool(
    client: DokployClient,
    name: string,
    args: Record<string, unknown>
): Promise<unknown> {
    // Parse tool name: db_{type}_{action}
    const match = name.match(/^db_(postgres|mysql|mariadb|mongo|redis)_(.+)$/);
    if (!match) throw new Error(`Unknown database tool: ${name}`);

    const dbType = match[1] as DbType;
    const action = match[2];
    const apiName = DB_API_NAMES[dbType];
    const idField = `${dbType}Id`;

    switch (action) {
        case "create":
            return client.post(`${apiName}.create`, {
                name: args.name,
                environmentId: args.environmentId,
                ...(args.databaseName ? { databaseName: args.databaseName } : {}),
                ...(args.databaseUser ? { databaseUser: args.databaseUser } : {}),
                ...(args.databasePassword
                    ? { databasePassword: args.databasePassword }
                    : {}),
                ...(args.dockerImage ? { dockerImage: args.dockerImage } : {}),
            });

        case "delete":
            return client.post(`${apiName}.delete`, {
                [idField]: args[idField],
            });

        case "deploy":
            return client.post(`${apiName}.deploy`, {
                [idField]: args[idField],
            });

        case "stop":
            return client.post(`${apiName}.stop`, {
                [idField]: args[idField],
            });

        default:
            throw new Error(`Unknown database action: ${action}`);
    }
}
