import { copyFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";

import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const pgMock = vi.hoisted(() => ({
  connectionStrings: [] as (string | undefined)[],
}));

vi.mock("pg", () => ({
  Client: class {
    constructor(config: { connectionString?: string }) {
      pgMock.connectionStrings.push(config.connectionString);
    }
    async connect() {}
    async query() {
      return { rows: [] };
    }
    async end() {}
  },
}));

const envExamplePath = path.join(process.cwd(), ".env.example");

let workDir: string;

beforeEach(() => {
  vi.resetModules();
  pgMock.connectionStrings = [];

  // 実際の .env.local を読まないよう、一時ディレクトリで実行する
  workDir = mkdtempSync(path.join(tmpdir(), "genba-migrate-"));
  mkdirSync(path.join(workDir, "db", "migrations"), { recursive: true });
  vi.spyOn(process, "cwd").mockReturnValue(workDir);
  vi.stubEnv("CI", "true");
  vi.stubEnv("DATABASE_URL", undefined);
  vi.stubEnv("DATABASE_URL_UNPOOLED", undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  rmSync(workDir, { recursive: true, force: true });
});

describe("scripts/migrate.ts の接続先", () => {
  it("CI では接続文字列が無ければ .env を読まずに失敗する", async () => {
    copyFileSync(envExamplePath, path.join(workDir, ".env.example"));

    await expect(import("./migrate")).rejects.toThrow(
      "CI では DATABASE_URL が必要です"
    );
    expect(pgMock.connectionStrings).toEqual([]);
  });
});
