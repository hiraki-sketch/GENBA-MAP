import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { replaceHyperdriveId } from "./replace-hyperdrive-id";

const wrangler = readFileSync(
  path.join(process.cwd(), "wrangler.jsonc"),
  "utf8"
);

describe("replaceHyperdriveId", () => {
  it("wrangler.jsonc の Hyperdrive ID を差し替える", () => {
    const nextId = "0123456789abcdef0123456789abcdef";
    const updated = replaceHyperdriveId(wrangler, nextId);

    expect(updated).toContain(`"id": "${nextId}"`);
    expect(updated).not.toContain("00000000000000000000000000000000");
    expect(updated).toContain(
      '"localConnectionString": "postgresql://genba:genba@localhost:5434/genba_map"'
    );
  });

  it("不正な ID は拒否する", () => {
    expect(() => replaceHyperdriveId(wrangler, "not-an-id")).toThrow(
      "32 文字の 16 進数"
    );
  });
});
