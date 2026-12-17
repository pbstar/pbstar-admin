import { cpSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { templateDir } from "./registry";

export function copyTemplate(target: string, key: string, external: boolean) {
  for (const entry of readdirSync(templateDir)) {
    if (!external && entry === ".gitignore") continue;
    const destination = join(target, entry);
    if (readdirSync(target).includes(entry)) throw Error(`模板与现有文件冲突：${entry}`);
    cpSync(join(templateDir, entry), destination, { recursive: true, force: false, errorOnExist: true });
  }
  // 仅替换模板自身的文件，保留外部仓库的 README 和其它内容。
  const files = readdirSync(templateDir, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name !== ".gitignore")
    .map(entry => join(target, relative(templateDir, entry.parentPath), entry.name));
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    if (text.includes("app-template-package-name")) {
      writeFileSync(file, text.replaceAll("app-template-package-name", key));
    }
  }
}
