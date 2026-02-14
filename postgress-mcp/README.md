# PostgreSQL MCP Server

A comprehensive Model Context Protocol (MCP) server for PostgreSQL databases. Provides **31 tools** and **4 resources** for complete database management through AI assistants.

## Installation

```bash
npm install
npm run build
```

## Configuration

Set PostgreSQL connection using **either** approach:

### Option A: Connection URL
```
DATABASE_URL=postgresql://user:password@localhost:5432/mydb
```

### Option B: Individual Variables
```
PGHOST=localhost
PGPORT=5432
PGDATABASE=postgres
PGUSER=postgres
PGPASSWORD=your_password
PGSSL=true  # optional
```

## Usage with Claude Desktop

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "postgres": {
      "command": "node",
      "args": ["/absolute/path/to/postgress-mcp/dist/index.js"],
      "env": {
        "DATABASE_URL": "postgresql://user:password@localhost:5432/mydb"
      }
    }
  }
}
```

## Usage with Cursor

Add to your `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "postgres": {
      "command": "node",
      "args": ["/absolute/path/to/postgress-mcp/dist/index.js"],
      "env": {
        "DATABASE_URL": "postgresql://user:password@localhost:5432/mydb"
      }
    }
  }
}
```

## Tools (31)

### Query Execution
| Tool | Description |
|------|-------------|
| `query` | Execute read-only SQL (SELECT) with optional params |
| `execute` | Execute write SQL (INSERT/UPDATE/DELETE) with params |
| `explain_query` | Run EXPLAIN ANALYZE on a query |

### Schema Introspection
| Tool | Description |
|------|-------------|
| `list_databases` | List all databases with sizes |
| `list_schemas` | List all schemas |
| `list_tables` | List tables (filtered by schema) with sizes & row estimates |
| `describe_table` | Full column definitions, types, and constraints |
| `list_views` | List views with definitions |
| `list_functions` | List user-defined functions |
| `list_triggers` | List triggers on a table |
| `list_constraints` | List PK/FK/UNIQUE/CHECK constraints |
| `list_extensions` | List installed extensions |

### Table Management (DDL)
| Tool | Description |
|------|-------------|
| `create_table` | Create tables with typed columns, constraints, FKs |
| `alter_table` | Add/drop/rename columns, change types, set defaults |
| `drop_table` | Drop tables (supports CASCADE, IF EXISTS) |
| `rename_table` | Rename a table |
| `truncate_table` | Truncate with RESTART IDENTITY / CASCADE |

### Index Management
| Tool | Description |
|------|-------------|
| `list_indexes` | List indexes with type, size, definition |
| `create_index` | Create B-tree/Hash/GIN/GiST/BRIN, UNIQUE, partial indexes |
| `drop_index` | Drop indexes (supports CONCURRENTLY) |

### Advanced Operations
| Tool | Description |
|------|-------------|
| `create_extension` | Install extensions (e.g., uuid-ossp, PostGIS) |
| `drop_extension` | Remove extensions |
| `create_function` | Create PL/pgSQL or SQL functions |
| `drop_function` | Drop functions |
| `get_table_stats` | Row counts, sizes, dead tuples, vacuum info |
| `get_database_size` | Database size, version, connections |
| `list_active_queries` | Show running queries with duration |
| `cancel_query` | Cancel/terminate a query by PID |
| `vacuum_table` | VACUUM (FULL/ANALYZE) a table |
| `create_schema` | Create a new schema |
| `drop_schema` | Drop a schema (CASCADE) |

## Resources (4)

| URI Pattern | Description |
|-------------|-------------|
| `postgres://schemas` | All schemas in the database |
| `postgres://schema/{schema}/tables` | Tables in a given schema |
| `postgres://table/{schema}/{table}/columns` | Column info for a table |
| `postgres://table/{schema}/{table}/indexes` | Indexes on a table |

## Development

```bash
npm run dev    # Run with tsx (auto-reload)
npm run build  # Compile TypeScript
npm start      # Run compiled JS
```

## License

MIT
