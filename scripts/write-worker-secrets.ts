import { writeFileSync } from "node:fs";

const outputPath = process.argv[2];
const secret = process.env.BETTER_AUTH_SECRET?.trim();

if (!outputPath) {
  console.error("出力先ファイルを指定してください。");
  process.exit(1);
}

if (!secret) {
  console.error("BETTER_AUTH_SECRET が設定されていません。");
  process.exit(1);
}

writeFileSync(
  outputPath,
  `${JSON.stringify({ BETTER_AUTH_SECRET: secret }, null, 2)}\n`,
  { mode: 0o600 }
);
