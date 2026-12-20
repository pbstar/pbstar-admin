import { fileURLToPath } from "node:url";
import { externalPaths } from "./registry";

export const prettierArgs = [
  fileURLToPath(import.meta.resolve("prettier/bin/prettier.cjs")),
  "**/*.{ts,vue,js,css,html,json,md}",
  ...externalPaths().map((path) => `!${path}/**`),
  "!backend/seed.json",
  "!backend/db.json",
  "--plugin",
  fileURLToPath(import.meta.resolve("prettier-plugin-markdown-compact-tables")),
  "--end-of-line",
  "auto",
];
