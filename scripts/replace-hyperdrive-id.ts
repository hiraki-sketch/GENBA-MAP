import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const placeholderId = "00000000000000000000000000000000";
const wranglerPath = path.join(process.cwd(), "wrangler.jsonc");

export function replaceHyperdriveId(
  contents: string,
  hyperdriveId: string
) {
  const id = hyperdriveId.trim();
  if (!/^[0-9a-f]{32}$/i.test(id)) {
    throw new Error("HYPERDRIVE_ID は 32 文字の 16 進数である必要があります。");
  }
  if (id === placeholderId) {
    throw new Error("HYPERDRIVE_ID にプレースホルダは使えません。");
  }

  const pattern = /("binding"\s*:\s*"HYPERDRIVE"\s*,\s*(?:\/\/[^\n]*\n\s*)*"id"\s*:\s*")([^"]+)(")/;
  if (!pattern.test(contents)) {
    throw new Error("wrangler.jsonc に HYPERDRIVE の id が見つかりません。");
  }

  return contents.replace(pattern, `$1${id}$3`);
}

function main() {
  const hyperdriveId = process.env.HYPERDRIVE_ID;
  if (!hyperdriveId?.trim()) {
    throw new Error("HYPERDRIVE_ID が設定されていません。");
  }

  const current = readFileSync(wranglerPath, "utf8");
  writeFileSync(wranglerPath, replaceHyperdriveId(current, hyperdriveId));
}

if (process.argv[1]?.includes("replace-hyperdrive-id")) {
  try {
    main();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
