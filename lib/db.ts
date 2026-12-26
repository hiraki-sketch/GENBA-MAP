import { cache } from "react";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { Pool, type QueryResultRow } from "pg";

const localConnectionString =
  "postgresql://genba:genba@localhost:5434/genba_map";

type HyperdriveBinding = {
  connectionString: string;
};

export function isWorkersRuntime() {
  return (
    typeof navigator !== "undefined" &&
    navigator.userAgent === "Cloudflare-Workers"
  );
}

function getNodeConnectionString() {
  return process.env.DATABASE_URL ?? localConnectionString;
}

function getHyperdriveConnectionString() {
  const { env } = getCloudflareContext();
  const hyperdrive = env.HYPERDRIVE as HyperdriveBinding | undefined;
  if (!hyperdrive?.connectionString) {
    throw new Error("HYPERDRIVE バインディングが設定されていません。");
  }
  return hyperdrive.connectionString;
}

function createPool(connectionString: string, requestScoped: boolean) {
  return new Pool({
    connectionString,
    connectionTimeoutMillis: 5000,
    ...(requestScoped ? { maxUses: 1 } : {}),
  });
}

const globalForDb = globalThis as typeof globalThis & {
  pgPool?: Pool;
};

let nodePool: Pool | undefined;

function getNodePool() {
  if (nodePool) {
    return nodePool;
  }

  nodePool =
    globalForDb.pgPool ?? createPool(getNodeConnectionString(), false);

  if (process.env.NODE_ENV !== "production") {
    globalForDb.pgPool = nodePool;
  }

  return nodePool;
}

const getWorkersPool = cache(() =>
  createPool(getHyperdriveConnectionString(), true)
);

export function getPool() {
  return isWorkersRuntime() ? getWorkersPool() : getNodePool();
}

export const pool = new Proxy({} as Pool, {
  get(_target, property) {
    const current = getPool();
    const value = Reflect.get(current, property, current);
    return typeof value === "function" ? value.bind(current) : value;
  },
});

export async function closePool() {
  const current = isWorkersRuntime() ? undefined : nodePool ?? globalForDb.pgPool;
  if (current) {
    await current.end();
  }
  nodePool = undefined;
  delete globalForDb.pgPool;
}

function collectErrorParts(error: unknown): string[] {
  if (typeof error !== "object" || error === null) {
    return [];
  }

  const record = error as {
    code?: unknown;
    errors?: unknown;
  };
  const parts: string[] = [];

  if (error instanceof Error) {
    parts.push(error.message);
  }

  if (typeof record.code === "string") {
    parts.push(record.code);
  }

  if (Array.isArray(record.errors)) {
    parts.push(...record.errors.flatMap(collectErrorParts));
  }

  return parts;
}

function toDbError(error: unknown) {
  const combined = collectErrorParts(error).join(" ");

  if (
    combined.includes("ECONNREFUSED") ||
    combined.includes("connect") ||
    combined.includes("timeout")
  ) {
    return new Error(
      "PostgreSQL に接続できません。Docker Desktop を起動してから npm run db:up を実行してください。"
    );
  }

  if (error instanceof Error && error.message) {
    return error;
  }

  return new Error("データベースの操作に失敗しました。");
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
) {
  try {
    const current = getPool();
    const result =
      params === undefined
        ? await current.query<T>(text)
        : await current.query<T>(text, params);
    return result.rows;
  } catch (error) {
    throw toDbError(error);
  }
}
