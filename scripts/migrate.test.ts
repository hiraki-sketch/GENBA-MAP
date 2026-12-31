import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";

import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const pgMock = vi.hoisted(() => ({
  connectionStrings: [] as (string | undefined)[],
  ended: 0,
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
    async end() {
      pgMock.ended += 1;
    }
  },
}));

const envExamplePath = path.join(process.cwd(), ".env.example");
const defaultUrl = "postgresql://genba:genba@localhost:5434/genba_map";
const appUrl = "postgresql://user:pass@app.example.com/db";
const directUrl = "postgresql://user:pass@direct.example.com/db";

let workDir: string;

function writeEnv(filename: string, lines: string[]) {
  writeFileSync(path.join(workDir, filename), lines.join("\n"));
}

async function runMigrate() {
  await import("./migrate");
  await vi.waitFor(() => expect(pgMock.ended).toBe(1));
  return pgMock.connectionStrings[0];
}

beforeEach(() => {
  vi.resetModules();
  pgMock.connectionStrings = [];
  pgMock.ended = 0;

  // 実際の .env.local や環境変数を読まないよう、一時ディレクトリで実行する
  workDir = mkdtempSync(path.join(tmpdir(), "genba-migrate-"));
  mkdirSync(path.join(workDir, "db", "migrations"), { recursive: true });
  vi.spyOn(process, "cwd").mockReturnValue(workDir);
  vi.stubEnv("DATABASE_URL", undefined);
  vi.stubEnv("DATABASE_URL_UNPOOLED", undefined);
  // GitHub Actions は CI=true を設定するが、ここではローカル実行の挙動を確かめる
  vi.stubEnv("CI", undefined);
  vi.stubEnv("GITHUB_ACTIONS", undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  rmSync(workDir, { recursive: true, force: true });
});

describe("scripts/migrate.ts の接続先", () => {
  it(".env.example だけの Docker 環境ではローカル DB に接続する", async () => {
    copyFileSync(envExamplePath, path.join(workDir, ".env.example"));

    expect(await runMigrate()).toBe(defaultUrl);
  });

  it("DATABASE_URL_UNPOOLED が空なら DATABASE_URL を使う", async () => {
    writeEnv(".env", [`DATABASE_URL=${appUrl}`, "DATABASE_URL_UNPOOLED="]);

    expect(await runMigrate()).toBe(appUrl);
  });

  it("DATABASE_URL_UNPOOLED があればそちらを優先する", async () => {
    copyFileSync(envExamplePath, path.join(workDir, ".env.example"));
    writeEnv(".env.local", [
      `DATABASE_URL="${appUrl}"`,
      `DATABASE_URL_UNPOOLED="${directUrl}"`,
    ]);

    expect(await runMigrate()).toBe(directUrl);
  });

  it("どちらも空ならローカル DB に接続する", async () => {
    writeEnv(".env", ["DATABASE_URL=", "DATABASE_URL_UNPOOLED="]);

    expect(await runMigrate()).toBe(defaultUrl);
  });

  it("CI では接続文字列が無ければ .env を読まずに失敗する", async () => {
    vi.stubEnv("CI", "true");
    copyFileSync(envExamplePath, path.join(workDir, ".env.example"));

    await expect(import("./migrate")).rejects.toThrow(
      "CI では DATABASE_URL が必要です"
    );
    expect(pgMock.connectionStrings).toEqual([]);
  });
});
