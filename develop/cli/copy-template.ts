import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { templateDir } from "./registry";

export function copyTemplate(target: string, key: string, external: boolean) {
  const existing = new Set(readdirSync(target));
  const placeholder = "app-template-package-name";
  // 按文件创建父目录，避免把模板里遗留的空目录复制到新应用。
  for (const entry of readdirSync(templateDir, {
    recursive: true,
    withFileTypes: true,
  })) {
    if (!entry.isFile()) continue;
    const source = join(entry.parentPath, entry.name);
    const file = relative(templateDir, source);
    if (!external && file === ".gitignore") continue;
    const top = file.split(sep)[0];
    if (existing.has(top)) throw Error(`模板与现有文件冲突：${top}`);
    const destination = join(target, file);
    const data = readFileSync(source);
    const content = data.includes(placeholder)
      ? data.toString().replaceAll(placeholder, key)
      : data;
    mkdirSync(dirname(destination), { recursive: true });
    writeFileSync(destination, content, { flag: "wx" });
  }
}
