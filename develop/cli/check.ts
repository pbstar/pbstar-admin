import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import apps from "@Papps/apps.json" with { type: "json" };
import { copyTemplate } from "./copy-template";
import { validateMenus, menuPages } from "./menus";
import { prettierArgs } from "./prettier";
import {
  root,
  templateDir,
  validateRegistry,
  validateEntries,
  availableApps,
} from "./registry";
import { banner, ok, fail } from "./ui";

// 按工程汇总输出，避免并行检查时错误信息交错。
function check(name: string, args: string[]) {
  return new Promise<boolean>((resolve) => {
    const child = spawn(process.execPath, args, { cwd: root });
    let output = "";
    child.stdout.on("data", (data) => (output += data));
    child.stderr.on("data", (data) => (output += data));
    child.on("error", (error) => fail(error.message));
    child.on("close", (code) => {
      if (code === 0) ok(name);
      else fail(`${name} 检查失败`);
      if (output.trim()) console.log(output.trimEnd());
      resolve(code === 0);
    });
  });
}

async function checkTypes() {
  validateRegistry(apps);
  validateEntries(templateDir);
  const available = availableApps(apps);
  const targets = ["main", "develop"];
  for (const { appKey } of available) {
    validateEntries(join(root, "apps", appKey));
    targets.push(`apps/${appKey}`);
  }
  validateMenus(available);

  const tsc = fileURLToPath(
    new URL("./bin/tsc", import.meta.resolve("typescript/package.json")),
  );
  // 在 apps 下生成模板，确保相对路径和真实子应用一致。
  const sample = mkdtempSync(join(root, "apps/.check-"));
  try {
    copyTemplate(sample, "sample", false);
    menuPages(sample);
    const checks = [...targets, sample].map((dir) => {
      const name = dir === sample ? "CLI 模板" : dir;
      return check(name, [tsc, "-p", dir, "--runExternalCode"]);
    });
    return await Promise.all(checks);
  } finally {
    rmSync(sample, { recursive: true, force: true });
  }
}

banner("代码检查");
const results = await checkTypes();
const formatted = await check("格式化", [...prettierArgs, "--check"]);
if (!formatted) fail("运行 pnpm run format 自动修复");
results.push(formatted);
const failed = results.filter((passed) => !passed).length;
if (failed) {
  fail(`${failed} 项检查未通过`);
  process.exitCode = 1;
} else ok(`${results.length} 项检查全部通过`);
