import { describe, expect, it } from "vitest";

import {
  assertDirectDatabaseUrl,
  resolveMigrateConnectionString,
} from "./migrate-connection";

describe("resolveMigrateConnectionString", () => {
  it("CI で DATABASE_URL が無いときは失敗する", () => {
    expect(() =>
      resolveMigrateConnectionString({ isCi: true })
    ).toThrow("CI では DATABASE_URL が必要です");
  });

  it("CI では直接接続の DATABASE_URL を返す", () => {
    expect(
      resolveMigrateConnectionString({
        isCi: true,
        databaseUrl:
          "postgresql://genba:secret@ep-example.ap-southeast-1.aws.neon.tech/genba_map?sslmode=require",
      })
    ).toBe(
      "postgresql://genba:secret@ep-example.ap-southeast-1.aws.neon.tech/genba_map?sslmode=require"
    );
  });

  it("ローカルでは DATABASE_URL が無いとき localhost を使う", () => {
    expect(resolveMigrateConnectionString({ isCi: false })).toBe(
      "postgresql://genba:genba@localhost:5434/genba_map"
    );
  });

  it("ホスト名に -pooler があるときは失敗する", () => {
    expect(() =>
      assertDirectDatabaseUrl(
        "postgresql://genba:secret@ep-example-pooler.ap-southeast-1.aws.neon.tech/genba_map"
      )
    ).toThrow("直接接続文字列");
  });
});
