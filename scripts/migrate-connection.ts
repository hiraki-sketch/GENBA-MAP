const localConnectionString =
  "postgresql://genba:genba@localhost:5434/genba_map";

export function isCiRuntime(
  env: NodeJS.ProcessEnv = process.env
) {
  return env.CI === "true" || env.GITHUB_ACTIONS === "true";
}

export function getDatabaseHostname(connectionString: string) {
  try {
    return new URL(connectionString).hostname;
  } catch {
    throw new Error("DATABASE_URL の形式が正しくありません。");
  }
}

export function assertDirectDatabaseUrl(connectionString: string) {
  const hostname = getDatabaseHostname(connectionString);
  if (hostname.includes("-pooler")) {
    throw new Error(
      "マイグレーションには Neon の直接接続文字列を使ってください。ホスト名に -pooler が含まれる接続は使えません。"
    );
  }
}

export function resolveMigrateConnectionString(options: {
  databaseUrl?: string;
  databaseUrlUnpooled?: string;
  isCi: boolean;
}) {
  const databaseUrl = options.databaseUrl?.trim();
  const databaseUrlUnpooled = options.databaseUrlUnpooled?.trim();
  const connectionString = databaseUrlUnpooled || databaseUrl;

  if (options.isCi) {
    if (!connectionString) {
      throw new Error(
        "CI では DATABASE_URL が必要です。localhost へのフォールバックはしません。"
      );
    }
    assertDirectDatabaseUrl(connectionString);
    return connectionString;
  }

  const localConnectionStringToUse =
    connectionString || localConnectionString;
  assertDirectDatabaseUrl(localConnectionStringToUse);
  return localConnectionStringToUse;
}
