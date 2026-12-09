import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { Client } from "pg";

const rootDir = process.cwd();
const migrationsDir = path.join(rootDir, "db", "migrations");

const adminUrl =
  process.env.DATABASE_ADMIN_URL ??
  "postgresql://genba:genba@localhost:5434/genba_map";

const testDbName = "genba_map_test";

const testUrl =
  process.env.DATABASE_URL_TEST ??
  `postgresql://genba:genba@localhost:5434/${testDbName}`;

async function ensureDatabase() {
  const client = new Client({ connectionString: adminUrl });
  await client.connect();

  try {
    const existing = await client.query<{ exists: boolean }>(
      `SELECT EXISTS(
         SELECT 1 FROM pg_database WHERE datname = $1
       ) AS exists`,
      [testDbName]
    );

    if (!existing.rows[0]?.exists) {
      await client.query(`CREATE DATABASE ${testDbName}`);
      console.log(`created database ${testDbName}`);
    } else {
      console.log(`database ${testDbName} already exists`);
    }
  } finally {
    await client.end();
  }
}

async function migrateTestDatabase() {
  const client = new Client({ connectionString: testUrl });
  await client.connect();

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        filename TEXT PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `);

    const files = readdirSync(migrationsDir)
      .filter((filename) => filename.endsWith(".sql"))
      .sort();

    const applied = await client.query<{ filename: string }>(
      "SELECT filename FROM schema_migrations"
    );
    const appliedSet = new Set(applied.rows.map((row) => row.filename));

    for (const filename of files) {
      if (appliedSet.has(filename)) {
        console.log(`skip  ${filename}`);
        continue;
      }

      const filePath = path.join(migrationsDir, filename);
      const sql = readFileSync(filePath, "utf8");

      await client.query("BEGIN");
      try {
        await client.query(sql);
        await client.query(
          "INSERT INTO schema_migrations (filename) VALUES ($1)",
          [filename]
        );
        await client.query("COMMIT");
        console.log(`apply ${filename}`);
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }
    }
  } finally {
    await client.end();
  }
}

async function main() {
  if (!existsSync(migrationsDir)) {
    throw new Error(`migrations が見つかりません: ${migrationsDir}`);
  }

  await ensureDatabase();
  await migrateTestDatabase();
  console.log(`test database ready: ${testUrl}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
