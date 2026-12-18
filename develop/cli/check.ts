import { validateMenus, menuPages } from "./menus";
import { spawn } from "child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { mkdtempSync, rmSync } from "node:fs";
import { copyTemplate } from "./copy-template";
import apps from "../../apps/apps.json" with { type: "json" };
import { root, templateDir, validateRegistry, validateEntries, availableApps } from "./registry";
import { banner, ok, fail } from "./ui";

banner("代码检查");
const prettierBin = path.join(
  path.dirname(createRequire(path.join(root, "package.json")).resolve("prettier/package.json")),
  "bin/prettier.cjs",
);
const targets = ["main/tsconfig.json", "develop/tsconfig.json"];
validateRegistry(apps);
validateEntries(templateDir);
const available = availableApps(apps);
for (const { appKey } of available) {
  validateEntries(path.join(root, "apps", appKey));
  targets.push(`apps/${appKey}/tsconfig.json`);
}
validateMenus(available);

/** 跑单个工程的类型检查，输出按完成顺序打印，避免并行交错难读 */
const runCheck = (
  tsconfig: string,
): Promise<number | null> =>
  new Promise((resolve) => {
    const child = spawn("vue-tsc", ["-p", tsconfig, "--noEmit"], {
      cwd: root,
      shell: process.platform === "win32",
    });
    let output = "";
    child.stdout.on("data", (d) => (output += d));
    child.stderr.on("data", (d) => (output += d));
    child.on("error", (error) => fail(`无法运行 vue-tsc：${error.message}`));
    child.on("close", (code) => {
      const name = path.dirname(tsconfig) === sample ? "CLI 模板" : path.dirname(tsconfig);
      if (code === 0) ok(name);
      else fail(`${name} 检查失败`);
      if (output.trim()) console.log(output.trimEnd());
      resolve(code);
    });
  });

// 模板的相对引用以 apps 下的生成目录为准，直接检查模板源码会解析到错误路径。
const sample = mkdtempSync(path.join(root, "apps/.check-"));
async function checkAll() {
  try {
    copyTemplate(sample, "sample", false);
    menuPages(sample);
    targets.push(path.join(sample, "tsconfig.json"));
    return await Promise.all(targets.map(runCheck));
  } finally {
    rmSync(sample, { recursive: true, force: true });
  }
}
/** 检查代码格式，输出未格式化的文件 */
const runPrettier = (): Promise<number | null> =>
  new Promise((resolve) => {
    const args = [
      "--check",
      "**/*.{ts,vue,js,css,html,json,md}",
      "!apps/out-app/**",
      "!backend/seed.json",
      "!backend/db.json",
      "--end-of-line",
      "auto",
    ];
    const child = spawn(process.execPath, [prettierBin, ...args], { cwd: root });
    let output = "";
    child.stdout.on("data", (d) => (output += d));
    child.stderr.on("data", (d) => (output += d));
    child.on("error", (error) => fail(`无法运行 prettier：${error.message}`));
    child.on("close", (code) => {
      if (code === 0) ok("格式化");
      else fail("格式化检查失败，运行 prettier --write 自动修复");
      if (output.trim()) console.log(output.trimEnd());
      resolve(code);
    });
  });
const results = await checkAll();
results.push(await runPrettier());

const failed = results.filter(code => code !== 0).length;
if (failed) {
  fail(`${failed} 项检查未通过`);
  process.exit(1);
}
ok(`${targets.length + 1} 项检查全部通过`);
