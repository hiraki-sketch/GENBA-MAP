import path from "node:path";
import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.join(__dirname),
  },
  // Node 向けのビルドでは pg-cloudflare の Workers 用ファイルが追跡されないため明示的に含める
  outputFileTracingIncludes: {
    "/*": ["./node_modules/pg-cloudflare/**/*"],
  },
  experimental: {
    serverActions: {
      // 写真は最大5枚・1枚5MB。multipart の余裕を見て 26MB にする。
      bodySizeLimit: "26mb",
    },
  },
};

export default nextConfig;

initOpenNextCloudflareForDev();
