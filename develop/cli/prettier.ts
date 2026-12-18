import { createRequire } from "node:module";
import path from "node:path";
import { root } from "./registry";

// 直接由 Node 执行 Prettier 入口，避免 Windows 下经 shell 启动的问题。
export const prettierBin = path.join(
  path.dirname(
    createRequire(path.join(root, "package.json")).resolve(
      "prettier/package.json",
    ),
  ),
  "bin/prettier.cjs",
);

/** 检查与格式化共用的文件范围、插件和换行设置 */
export const prettierArgs = [
  "**/*.{ts,vue,js,css,html,json,md}",
  "!apps/out-app/**",
  "!backend/seed.json",
  "!backend/db.json",
  "--plugin",
  "prettier-plugin-markdown-compact-tables",
  "--end-of-line",
  "auto",
];
